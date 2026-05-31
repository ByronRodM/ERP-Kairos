import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { registrarVenta } from '../services/venta.service.js';

// GET /api/ventas?desde=&hasta=
export async function listar(req, res) {
  const { desde, hasta } = req.query;
  const where = {};
  if (desde || hasta) {
    where.fecha = {};
    if (desde) where.fecha.gte = new Date(desde);
    if (hasta) where.fecha.lte = new Date(`${hasta}T23:59:59`);
  }
  const ventas = await prisma.venta.findMany({
    where,
    orderBy: { fecha: 'desc' },
    include: {
      cliente: { select: { id: true, nombre: true } },
      usuario: { select: { id: true, nombre: true } },
      _count: { select: { detalles: true } },
    },
  });
  res.json(ventas);
}

// GET /api/ventas/:id  (datos completos para reimprimir el ticket)
export async function obtener(req, res) {
  const id = Number(req.params.id);
  const venta = await prisma.venta.findUnique({
    where: { id },
    include: {
      detalles: { include: { producto: { select: { id: true, nombre: true, sku: true } } } },
      cliente: true,
      usuario: { select: { id: true, nombre: true } },
    },
  });
  if (!venta) throw new AppError('Venta no encontrada', 404);
  res.json(venta);
}

// POST /api/ventas
export async function crear(req, res) {
  const venta = await registrarVenta({ ...req.body, usuarioId: req.usuario.id });
  res.status(201).json(venta);
}
