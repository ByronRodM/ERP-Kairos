import { prisma } from './prisma.js';

// Lee un parámetro de la tabla configuracion con valor por defecto.
export async function getConfig(clave, porDefecto = null) {
  const row = await prisma.configuracion.findUnique({ where: { clave } });
  return row ? row.valor : porDefecto;
}

export async function getConfigInt(clave, porDefecto) {
  const valor = await getConfig(clave, null);
  const n = parseInt(valor, 10);
  return Number.isNaN(n) ? porDefecto : n;
}
