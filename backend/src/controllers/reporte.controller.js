import { prisma } from '../lib/prisma.js';

function rangoFechas(query) {
  const { desde, hasta } = query;
  const filtro = {};
  if (desde) filtro.gte = new Date(desde);
  if (hasta) filtro.lte = new Date(`${hasta}T23:59:59`);
  return Object.keys(filtro).length ? filtro : undefined;
}

// GET /api/reportes/ventas-por-categoria?desde=&hasta=
// Suma el importe vendido agrupado por categoría de producto.
export async function ventasPorCategoria(req, res) {
  const fecha = rangoFechas(req.query);
  const detalles = await prisma.ventaDetalle.findMany({
    where: fecha ? { venta: { fecha, estado: 'completada' } } : { venta: { estado: 'completada' } },
    include: { producto: { include: { categoria: { select: { id: true, nombre: true } } } } },
  });

  const mapa = new Map();
  for (const d of detalles) {
    const cat = d.producto.categoria;
    const actual = mapa.get(cat.id) ?? { categoriaId: cat.id, categoria: cat.nombre, unidades: 0, total: 0 };
    actual.unidades += d.cantidad;
    actual.total += Number(d.subtotal);
    mapa.set(cat.id, actual);
  }
  res.json([...mapa.values()].sort((a, b) => b.total - a.total));
}

// GET /api/reportes/ingresos?desde=&hasta=
// Ingresos por ventas y por reparaciones entregadas.
export async function ingresos(req, res) {
  const fecha = rangoFechas(req.query);

  const ventasAgg = await prisma.venta.aggregate({
    where: fecha ? { fecha, estado: 'completada' } : { estado: 'completada' },
    _sum: { total: true },
    _count: true,
  });

  const reparaciones = await prisma.ordenReparacion.findMany({
    where: fecha ? { estado: 'entregado', fechaEntrega: fecha } : { estado: 'entregado' },
    select: { costoTotal: true },
  });
  const totalReparaciones = reparaciones.reduce((s, r) => s + Number(r.costoTotal), 0);
  const totalVentas = Number(ventasAgg._sum.total ?? 0);

  res.json({
    ventas: { total: totalVentas, cantidad: ventasAgg._count },
    reparaciones: { total: totalReparaciones, cantidad: reparaciones.length },
    totalGeneral: totalVentas + totalReparaciones,
  });
}

// GET /api/reportes/reparaciones-por-estado
// Conteo de órdenes agrupadas por estado (para el tablero/resumen).
export async function reparacionesPorEstado(req, res) {
  const grupos = await prisma.ordenReparacion.groupBy({
    by: ['estado'],
    _count: { _all: true },
  });
  const resultado = grupos.map((g) => ({ estado: g.estado, cantidad: g._count._all }));
  res.json(resultado);
}

// GET /api/reportes/rotacion-inventario?dias=30
// Unidades que salieron por ventas/reparaciones en el periodo, por producto.
export async function rotacionInventario(req, res) {
  const dias = parseInt(req.query.dias, 10) || 30;
  const desde = new Date();
  desde.setDate(desde.getDate() - dias);

  const movimientos = await prisma.movimientoInventario.findMany({
    where: { tipo: 'salida', createdAt: { gte: desde } },
    include: { producto: { select: { id: true, nombre: true, sku: true, stock: true } } },
  });

  const mapa = new Map();
  for (const m of movimientos) {
    const p = m.producto;
    const actual = mapa.get(p.id) ?? {
      productoId: p.id,
      producto: p.nombre,
      sku: p.sku,
      stockActual: p.stock,
      unidadesVendidas: 0,
    };
    actual.unidadesVendidas += m.cantidad;
    mapa.set(p.id, actual);
  }
  res.json([...mapa.values()].sort((a, b) => b.unidadesVendidas - a.unidadesVendidas));
}
