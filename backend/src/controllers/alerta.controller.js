import { prisma } from '../lib/prisma.js';
import { estadoPorVencimiento, sumarDias } from '../lib/fechas.js';
import { getConfigInt } from '../lib/config.js';

// GET /api/alertas
// Reúne en un solo lugar: stock bajo, licencias por vencer y reparaciones
// estancadas (sin avanzar de estado en más de N días).
export async function panel(req, res) {
  const diasAlertaLic = await getConfigInt('dias_alerta_licencia', 7);
  const diasEstancada = await getConfigInt('dias_reparacion_estancada', 3);

  // --- Stock bajo (stock <= stockMinimo, productos activos) ---
  const productos = await prisma.producto.findMany({
    where: { activo: true },
    select: { id: true, nombre: true, sku: true, stock: true, stockMinimo: true },
  });
  const stockBajo = productos
    .filter((p) => p.stock <= p.stockMinimo)
    .sort((a, b) => a.stock - b.stock);

  // --- Licencias por vencer (vencen dentro de la ventana de alerta) ---
  const limite = sumarDias(new Date(), diasAlertaLic);
  const licencias = await prisma.licencia.findMany({
    where: { fechaVencimiento: { lte: limite } },
    orderBy: { fechaVencimiento: 'asc' },
    include: {
      cliente: { select: { id: true, nombre: true } },
      tipoLicencia: { select: { nombre: true } },
    },
  });
  const licenciasPorVencer = licencias
    .map((l) => ({ ...l, estado: estadoPorVencimiento(l.fechaVencimiento, diasAlertaLic) }))
    .filter((l) => l.estado === 'por_vencer' || l.estado === 'vencida');

  // --- Reparaciones estancadas (no entregadas, sin cambios recientes) ---
  const corte = new Date();
  corte.setDate(corte.getDate() - diasEstancada);
  const abiertas = await prisma.ordenReparacion.findMany({
    where: { estado: { not: 'entregado' } },
    include: {
      cliente: { select: { id: true, nombre: true } },
      historial: { orderBy: { createdAt: 'desc' }, take: 1 },
    },
  });
  const reparacionesEstancadas = abiertas
    .map((o) => {
      const ultimoCambio = o.historial[0]?.createdAt ?? o.fechaIngreso;
      return { orden: o, ultimoCambio };
    })
    .filter((x) => new Date(x.ultimoCambio) < corte)
    .map(({ orden, ultimoCambio }) => ({
      id: orden.id,
      numeroOrden: orden.numeroOrden,
      estado: orden.estado,
      cliente: orden.cliente?.nombre ?? null,
      equipo: `${orden.equipoTipo} ${orden.equipoMarca ?? ''}`.trim(),
      ultimoCambio,
      diasSinAvance: Math.floor((Date.now() - new Date(ultimoCambio)) / (24 * 60 * 60 * 1000)),
    }))
    .sort((a, b) => b.diasSinAvance - a.diasSinAvance);

  // --- Equipos listos sin entregar (estado "listo", esperando al cliente) ---
  const ordenesListas = await prisma.ordenReparacion.findMany({
    where: { estado: 'listo' },
    orderBy: { fechaIngreso: 'asc' },
    include: { cliente: { select: { id: true, nombre: true } } },
  });
  const listosSinEntregar = ordenesListas.map((o) => ({
    id: o.id,
    numeroOrden: o.numeroOrden,
    cliente: o.cliente?.nombre ?? null,
    equipo: `${o.equipoTipo} ${o.equipoMarca ?? ''}`.trim(),
  }));

  res.json({
    resumen: {
      stockBajo: stockBajo.length,
      listosSinEntregar: listosSinEntregar.length,
      reparacionesEstancadas: reparacionesEstancadas.length,
      licenciasPorVencer: licenciasPorVencer.length,
    },
    stockBajo,
    listosSinEntregar,
    reparacionesEstancadas,
    licenciasPorVencer,
  });
}
