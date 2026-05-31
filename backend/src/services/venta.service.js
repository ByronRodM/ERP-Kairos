import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

// Registra una venta de forma atómica:
//  - valida stock disponible de cada línea
//  - descuenta productos.stock
//  - registra movimientos_inventario (salida, motivo=venta)
//  - calcula subtotal/total con el descuento
// Todo dentro de una transacción: o se aplica completo, o nada.
export async function registrarVenta({ usuarioId, clienteId, items, descuento = 0, metodoPago }) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('La venta debe tener al menos un producto', 422);
  }

  return prisma.$transaction(async (tx) => {
    let subtotal = 0;
    const lineas = [];

    for (const item of items) {
      const producto = await tx.producto.findUnique({ where: { id: item.productoId } });
      if (!producto || !producto.activo) {
        throw new AppError(`Producto ${item.productoId} no disponible`, 404);
      }
      if (producto.stock < item.cantidad) {
        throw new AppError(
          `Stock insuficiente de "${producto.nombre}" (disponible: ${producto.stock}, solicitado: ${item.cantidad})`,
          409,
        );
      }
      const precioUnitario = Number(producto.precioVenta);
      const lineaSubtotal = precioUnitario * item.cantidad;
      subtotal += lineaSubtotal;
      lineas.push({
        productoId: producto.id,
        cantidad: item.cantidad,
        precioUnitario,
        subtotal: lineaSubtotal,
      });
    }

    if (descuento > subtotal) {
      throw new AppError('El descuento no puede ser mayor al subtotal', 422);
    }
    const total = subtotal - descuento;

    const venta = await tx.venta.create({
      data: {
        usuarioId,
        clienteId: clienteId ?? null,
        subtotal,
        descuento,
        total,
        metodoPago,
        detalles: { create: lineas },
      },
      include: {
        detalles: { include: { producto: { select: { id: true, nombre: true, sku: true } } } },
        cliente: { select: { id: true, nombre: true } },
        usuario: { select: { id: true, nombre: true } },
      },
    });

    // Descontar stock y registrar movimiento por cada línea.
    for (const linea of lineas) {
      await tx.producto.update({
        where: { id: linea.productoId },
        data: { stock: { decrement: linea.cantidad } },
      });
      await tx.movimientoInventario.create({
        data: {
          productoId: linea.productoId,
          tipo: 'salida',
          cantidad: linea.cantidad,
          motivo: 'venta',
          referenciaId: venta.id,
          usuarioId,
        },
      });
    }

    return venta;
  });
}
