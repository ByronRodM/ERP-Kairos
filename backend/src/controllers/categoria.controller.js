import { prisma } from '../lib/prisma.js';

export async function listar(req, res) {
  const categorias = await prisma.categoria.findMany({
    orderBy: { nombre: 'asc' },
    include: { _count: { select: { productos: true } } },
  });
  res.json(categorias);
}

export async function crear(req, res) {
  const categoria = await prisma.categoria.create({ data: req.body });
  res.status(201).json(categoria);
}

export async function actualizar(req, res) {
  const id = Number(req.params.id);
  const categoria = await prisma.categoria.update({ where: { id }, data: req.body });
  res.json(categoria);
}
