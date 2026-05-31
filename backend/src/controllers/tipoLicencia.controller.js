import { prisma } from '../lib/prisma.js';

export async function listar(req, res) {
  const tipos = await prisma.tipoLicencia.findMany({ orderBy: { nombre: 'asc' } });
  res.json(tipos);
}

export async function crear(req, res) {
  const tipo = await prisma.tipoLicencia.create({ data: req.body });
  res.status(201).json(tipo);
}

export async function actualizar(req, res) {
  const id = Number(req.params.id);
  const tipo = await prisma.tipoLicencia.update({ where: { id }, data: req.body });
  res.json(tipo);
}
