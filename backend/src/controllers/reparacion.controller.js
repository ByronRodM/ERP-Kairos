import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { env } from '../config/env.js';
import * as servicio from '../services/reparacion.service.js';

const incluirDetalle = {
  cliente: true,
  usuarioRecibe: { select: { id: true, nombre: true } },
  tecnico: { select: { id: true, nombre: true } },
  refacciones: { include: { producto: { select: { id: true, nombre: true, sku: true } } } },
  historial: {
    orderBy: { createdAt: 'asc' },
    include: { usuario: { select: { id: true, nombre: true } } },
  },
};

// Enlace público al que apunta el QR.
// Si hay PUBLIC_BASE_URL (despliegue/túnel) se usa tal cual; si no, se arma
// con la IP de LAN y el puerto (red local de la tienda).
function urlPublica(tokenPublico) {
  const base = env.publicBaseUrl || `http://${env.hostLanIp}:${env.publicPort}`;
  return `${base}/consulta?token=${tokenPublico}`;
}

// GET /api/reparaciones?estado=
export async function listar(req, res) {
  const { estado } = req.query;
  const where = {};
  if (estado) where.estado = estado;
  const ordenes = await prisma.ordenReparacion.findMany({
    where,
    orderBy: { fechaIngreso: 'desc' },
    include: {
      cliente: { select: { id: true, nombre: true, telefono: true } },
      tecnico: { select: { id: true, nombre: true } },
    },
  });
  res.json(ordenes);
}

// GET /api/reparaciones/:id
export async function obtener(req, res) {
  const id = Number(req.params.id);
  const orden = await prisma.ordenReparacion.findUnique({
    where: { id },
    include: incluirDetalle,
  });
  if (!orden) throw new AppError('Orden no encontrada', 404);
  res.json({ ...orden, urlPublica: urlPublica(orden.tokenPublico) });
}

// POST /api/reparaciones
export async function crear(req, res) {
  const orden = await servicio.crearOrden({ ...req.body, usuarioRecibeId: req.usuario.id });
  res.status(201).json({ ...orden, urlPublica: urlPublica(orden.tokenPublico) });
}

// PATCH /api/reparaciones/:id
export async function actualizar(req, res) {
  const ordenId = Number(req.params.id);
  const orden = await servicio.actualizarOrden({ ordenId, data: req.body });
  res.json(orden);
}

// DELETE /api/reparaciones/:id
// Elimina la orden y, en cascada, sus refacciones e historial. El stock
// descontado NO se repone (los movimientos de inventario quedan como registro).
export async function eliminar(req, res) {
  const id = Number(req.params.id);
  const orden = await prisma.ordenReparacion.findUnique({ where: { id } });
  if (!orden) throw new AppError('Orden no encontrada', 404);
  await prisma.ordenReparacion.delete({ where: { id } });
  res.status(204).end();
}

// POST /api/reparaciones/:id/estado
export async function cambiarEstado(req, res) {
  const ordenId = Number(req.params.id);
  const orden = await servicio.cambiarEstado({
    ordenId,
    estadoNuevo: req.body.estado,
    comentario: req.body.comentario,
    usuarioId: req.usuario.id,
  });
  res.json(orden);
}

// POST /api/reparaciones/:id/refacciones
export async function agregarRefaccion(req, res) {
  const ordenId = Number(req.params.id);
  const resultado = await servicio.agregarRefaccion({
    ordenId,
    productoId: req.body.productoId,
    cantidad: req.body.cantidad,
    usuarioId: req.usuario.id,
  });
  res.status(201).json(resultado);
}

// GET /api/publico/reparacion/:numeroOrden  (sin auth; busca por número o token)
// Devuelve solo datos no sensibles: estado, equipo y línea de tiempo.
export async function consultaPublica(req, res) {
  const clave = req.params.clave;
  const orden = await prisma.ordenReparacion.findFirst({
    where: { OR: [{ numeroOrden: clave }, { tokenPublico: clave }] },
    select: {
      numeroOrden: true,
      estado: true,
      equipoTipo: true,
      equipoMarca: true,
      equipoModelo: true,
      fechaIngreso: true,
      fechaEntrega: true,
      cliente: { select: { nombre: true } },
      historial: {
        orderBy: { createdAt: 'asc' },
        select: { estadoNuevo: true, comentario: true, createdAt: true },
      },
    },
  });
  if (!orden) throw new AppError('No se encontró ninguna orden con ese número', 404);

  // Mostrar solo el primer nombre del cliente por privacidad.
  const primerNombre = orden.cliente?.nombre?.split(' ')[0] ?? null;
  res.json({ ...orden, cliente: primerNombre ? { nombre: primerNombre } : null });
}
