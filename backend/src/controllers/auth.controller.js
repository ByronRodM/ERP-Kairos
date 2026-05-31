import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma.js';
import { firmarToken } from '../lib/jwt.js';

function usuarioPublico(u) {
  return { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol, activo: u.activo };
}

export async function login(req, res) {
  const { email, password } = req.body;
  const usuario = await prisma.usuario.findUnique({ where: { email } });
  if (!usuario || !usuario.activo) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  const ok = await bcrypt.compare(password, usuario.passwordHash);
  if (!ok) {
    return res.status(401).json({ error: 'Credenciales inválidas' });
  }
  const token = firmarToken({ sub: usuario.id, rol: usuario.rol, nombre: usuario.nombre });
  res.json({ token, usuario: usuarioPublico(usuario) });
}

export async function me(req, res) {
  const usuario = await prisma.usuario.findUnique({ where: { id: req.usuario.id } });
  if (!usuario) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }
  res.json({ usuario: usuarioPublico(usuario) });
}
