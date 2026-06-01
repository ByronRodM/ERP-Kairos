import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

function usuarioPublico(u) {
  return { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol, activo: u.activo };
}

// GET /api/usuarios/tecnicos  (autenticado): lista para asignar en órdenes.
// Incluye técnicos y admins (un admin también puede reparar).
export async function listarTecnicos(req, res) {
  const tecnicos = await prisma.usuario.findMany({
    where: { activo: true, rol: { in: ['tecnico', 'admin'] } },
    select: { id: true, nombre: true, rol: true },
    orderBy: { nombre: 'asc' },
  });
  res.json(tecnicos);
}

// GET /api/usuarios  (solo admin): listado completo.
export async function listar(req, res) {
  const usuarios = await prisma.usuario.findMany({ orderBy: { nombre: 'asc' } });
  res.json(usuarios.map(usuarioPublico));
}

// POST /api/usuarios  (solo admin)
export async function crear(req, res) {
  const { nombre, email, rol, password } = req.body;
  const usuario = await prisma.usuario.create({
    data: { nombre, email, rol, passwordHash: bcrypt.hashSync(password, 10) },
  });
  res.status(201).json(usuarioPublico(usuario));
}

// PUT /api/usuarios/:id  (solo admin). Si viene password, se actualiza.
export async function actualizar(req, res) {
  const id = Number(req.params.id);
  const { nombre, email, rol, activo, password } = req.body;
  const data = { nombre, email, rol, activo };
  if (password) data.passwordHash = bcrypt.hashSync(password, 10);
  const usuario = await prisma.usuario.update({ where: { id }, data });
  res.json(usuarioPublico(usuario));
}
