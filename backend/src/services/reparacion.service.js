import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { generarTokenPublico, generarNumeroOrden } from '../lib/tokens.js';

// Transiciones de estado permitidas (flujo del taller).
const FLUJO = {
  recibido: ['en_diagnostico', 'en_reparacion'],
  en_diagnostico: ['en_reparacion', 'listo'],
  en_reparacion: ['listo'],
  listo: ['entregado'],
  entregado: [],
};

// Crea la orden con número e identificador público únicos, y registra
// el primer asiento de bitácora (estado inicial: recibido).
export async function crearOrden({ usuarioRecibeId, ...datos }) {
  return prisma.$transaction(async (tx) => {
    const numeroOrden = await generarNumeroOrden(tx);
    const tokenPublico = generarTokenPublico();

    const orden = await tx.ordenReparacion.create({
      data: {
        ...datos,
        numeroOrden,
        tokenPublico,
        usuarioRecibeId,
        estado: 'recibido',
        // Sin refacciones aún, el costo total parte de la mano de obra.
        costoTotal: datos.costoManoObra ?? 0,
        historial: {
          create: {
            estadoAnterior: null,
            estadoNuevo: 'recibido',
            usuarioId: usuarioRecibeId,
            comentario: 'Equipo recibido',
          },
        },
      },
      include: { cliente: { select: { id: true, nombre: true } } },
    });
    return orden;
  });
}

// Cambia el estado validando la transición y registra la bitácora.
export async function cambiarEstado({ ordenId, estadoNuevo, usuarioId, comentario }) {
  return prisma.$transaction(async (tx) => {
    const orden = await tx.ordenReparacion.findUnique({ where: { id: ordenId } });
    if (!orden) throw new AppError('Orden no encontrada', 404);

    const estadoActual = orden.estado;
    if (estadoActual === estadoNuevo) {
      throw new AppError(`La orden ya está en estado "${estadoNuevo}"`, 422);
    }
    if (!FLUJO[estadoActual]?.includes(estadoNuevo)) {
      throw new AppError(
        `Transición no permitida: de "${estadoActual}" a "${estadoNuevo}"`,
        422,
      );
    }

    const data = { estado: estadoNuevo };
    if (estadoNuevo === 'entregado') data.fechaEntrega = new Date();

    await tx.ordenReparacion.update({ where: { id: ordenId }, data });
    await tx.reparacionHistorialEstado.create({
      data: {
        ordenId,
        estadoAnterior: estadoActual,
        estadoNuevo,
        usuarioId,
        comentario: comentario ?? null,
      },
    });

    return tx.ordenReparacion.findUnique({
      where: { id: ordenId },
      include: { historial: { orderBy: { createdAt: 'asc' } } },
    });
  });
}

// Agrega una refacción a la orden: descuenta stock del producto,
// registra el movimiento y recalcula el costo total de la orden.
export async function agregarRefaccion({ ordenId, productoId, cantidad, usuarioId }) {
  return prisma.$transaction(async (tx) => {
    const orden = await tx.ordenReparacion.findUnique({ where: { id: ordenId } });
    if (!orden) throw new AppError('Orden no encontrada', 404);
    if (orden.estado === 'entregado') {
      throw new AppError('No se pueden agregar refacciones a una orden entregada', 422);
    }

    const producto = await tx.producto.findUnique({ where: { id: productoId } });
    if (!producto || !producto.activo) throw new AppError('Producto no disponible', 404);
    if (producto.stock < cantidad) {
      throw new AppError(
        `Stock insuficiente de "${producto.nombre}" (disponible: ${producto.stock}, solicitado: ${cantidad})`,
        409,
      );
    }

    const precioUnitario = Number(producto.precioVenta);
    const subtotal = precioUnitario * cantidad;

    const refaccion = await tx.reparacionRefaccion.create({
      data: { ordenId, productoId, cantidad, precioUnitario, subtotal },
      include: { producto: { select: { id: true, nombre: true, sku: true } } },
    });

    await tx.producto.update({
      where: { id: productoId },
      data: { stock: { decrement: cantidad } },
    });
    await tx.movimientoInventario.create({
      data: {
        productoId,
        tipo: 'salida',
        cantidad,
        motivo: 'reparacion',
        referenciaId: ordenId,
        usuarioId,
      },
    });

    // Recalcular costo total = mano de obra + suma de refacciones.
    const agg = await tx.reparacionRefaccion.aggregate({
      where: { ordenId },
      _sum: { subtotal: true },
    });
    const totalRefacciones = Number(agg._sum.subtotal ?? 0);
    const costoTotal = Number(orden.costoManoObra) + totalRefacciones;
    await tx.ordenReparacion.update({
      where: { id: ordenId },
      data: { costoTotal },
    });

    return { refaccion, costoTotal };
  });
}

// Actualiza datos editables (diagnóstico, técnico, mano de obra) y
// recalcula el costo total si cambió la mano de obra.
export async function actualizarOrden({ ordenId, data }) {
  return prisma.$transaction(async (tx) => {
    const orden = await tx.ordenReparacion.findUnique({ where: { id: ordenId } });
    if (!orden) throw new AppError('Orden no encontrada', 404);

    const updateData = { ...data };
    if (data.costoManoObra !== undefined) {
      const agg = await tx.reparacionRefaccion.aggregate({
        where: { ordenId },
        _sum: { subtotal: true },
      });
      const totalRefacciones = Number(agg._sum.subtotal ?? 0);
      updateData.costoTotal = Number(data.costoManoObra) + totalRefacciones;
    }
    return tx.ordenReparacion.update({ where: { id: ordenId }, data: updateData });
  });
}
