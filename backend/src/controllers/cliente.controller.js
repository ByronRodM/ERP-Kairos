import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

// GET /api/clientes?q=
export async function listar(req, res) {
  const { q } = req.query;
  const where = q
    ? {
        OR: [
          { nombre: { contains: q, mode: 'insensitive' } },
          { telefono: { contains: q, mode: 'insensitive' } },
          { email: { contains: q, mode: 'insensitive' } },
        ],
      }
    : {};
  const clientes = await prisma.cliente.findMany({ where, orderBy: { nombre: 'asc' } });
  res.json(clientes);
}

// Ficha de cliente con historial unificado (compras, reparaciones, licencias).
export async function obtener(req, res) {
  const id = Number(req.params.id);
  const cliente = await prisma.cliente.findUnique({
    where: { id },
    include: {
      ventas: { orderBy: { fecha: 'desc' }, include: { detalles: true } },
      ordenes: { orderBy: { fechaIngreso: 'desc' } },
      licencias: { orderBy: { fechaVencimiento: 'desc' }, include: { tipoLicencia: true } },
    },
  });
  if (!cliente) throw new AppError('Cliente no encontrado', 404);
  res.json(cliente);
}

export async function crear(req, res) {
  const cliente = await prisma.cliente.create({ data: req.body });
  res.status(201).json(cliente);
}

export async function actualizar(req, res) {
  const id = Number(req.params.id);
  const cliente = await prisma.cliente.update({ where: { id }, data: req.body });
  res.json(cliente);
}
