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

// Elimina un cliente solo si no tiene historial asociado (ventas, órdenes o
// licencias), para no romper la integridad referencial.
export async function eliminar(req, res) {
  const id = Number(req.params.id);
  const cliente = await prisma.cliente.findUnique({
    where: { id },
    include: { _count: { select: { ventas: true, ordenes: true, licencias: true } } },
  });
  if (!cliente) throw new AppError('Cliente no encontrado', 404);

  const { ventas, ordenes, licencias } = cliente._count;
  if (ventas > 0 || ordenes > 0 || licencias > 0) {
    throw new AppError(
      'No se puede eliminar un cliente con compras, reparaciones o licencias registradas',
      409,
    );
  }
  await prisma.cliente.delete({ where: { id } });
  res.status(204).end();
}
