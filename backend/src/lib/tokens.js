import crypto from 'node:crypto';

// Token aleatorio no adivinable para el enlace público de la orden (QR).
export function generarTokenPublico() {
  return crypto.randomBytes(12).toString('hex'); // 24 caracteres hex
}

// Número de orden legible y secuencial por año: REP-2026-0001.
// Debe llamarse dentro de una transacción para evitar colisiones.
export async function generarNumeroOrden(tx) {
  const anio = new Date().getFullYear();
  const prefijo = `REP-${anio}-`;
  const ultima = await tx.ordenReparacion.findFirst({
    where: { numeroOrden: { startsWith: prefijo } },
    orderBy: { numeroOrden: 'desc' },
    select: { numeroOrden: true },
  });
  let consecutivo = 1;
  if (ultima) {
    const n = parseInt(ultima.numeroOrden.slice(prefijo.length), 10);
    if (!Number.isNaN(n)) consecutivo = n + 1;
  }
  return `${prefijo}${String(consecutivo).padStart(4, '0')}`;
}
