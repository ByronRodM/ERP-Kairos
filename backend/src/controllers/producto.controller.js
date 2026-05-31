import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

// GET /api/productos?categoriaId=&q=&stockBajo=true
export async function listar(req, res) {
  const { categoriaId, q, stockBajo } = req.query;
  const where = { activo: true };
  if (categoriaId) where.categoriaId = Number(categoriaId);
  if (q) {
    where.OR = [
      { nombre: { contains: q, mode: 'insensitive' } },
      { sku: { contains: q, mode: 'insensitive' } },
    ];
  }

  let productos = await prisma.producto.findMany({
    where,
    include: { categoria: { select: { id: true, nombre: true } } },
    orderBy: { nombre: 'asc' },
  });

  // Filtro de stock bajo (stock <= stockMinimo) — se aplica en memoria
  // porque Prisma no permite comparar dos columnas directamente en `where`.
  if (stockBajo === 'true') {
    productos = productos.filter((p) => p.stock <= p.stockMinimo);
  }

  res.json(productos);
}

export async function obtener(req, res) {
  const id = Number(req.params.id);
  const producto = await prisma.producto.findUnique({
    where: { id },
    include: {
      categoria: { select: { id: true, nombre: true } },
      movimientos: {
        orderBy: { createdAt: 'desc' },
        take: 50,
        include: { usuario: { select: { id: true, nombre: true } } },
      },
    },
  });
  if (!producto) throw new AppError('Producto no encontrado', 404);
  res.json(producto);
}

export async function crear(req, res) {
  const producto = await prisma.producto.create({ data: req.body });
  res.status(201).json(producto);
}

export async function actualizar(req, res) {
  const id = Number(req.params.id);
  const producto = await prisma.producto.update({ where: { id }, data: req.body });
  res.json(producto);
}

// Baja lógica: marca el producto como inactivo (conserva el historial).
export async function eliminar(req, res) {
  const id = Number(req.params.id);
  await prisma.producto.update({ where: { id }, data: { activo: false } });
  res.status(204).end();
}
