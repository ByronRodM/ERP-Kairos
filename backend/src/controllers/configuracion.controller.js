import { prisma } from '../lib/prisma.js';

// GET /api/configuracion  (autenticado): devuelve los parámetros como objeto plano.
export async function obtener(req, res) {
  const filas = await prisma.configuracion.findMany();
  const config = {};
  for (const f of filas) config[f.clave] = f.valor;
  res.json(config);
}

// PUT /api/configuracion  (solo admin): actualiza/crea pares clave-valor.
// Recibe un objeto { clave: valor, ... } y hace upsert de cada uno.
export async function actualizar(req, res) {
  const entradas = Object.entries(req.body || {});
  await prisma.$transaction(
    entradas.map(([clave, valor]) =>
      prisma.configuracion.upsert({
        where: { clave },
        update: { valor: String(valor) },
        create: { clave, valor: String(valor) },
      }),
    ),
  );
  const filas = await prisma.configuracion.findMany();
  const config = {};
  for (const f of filas) config[f.clave] = f.valor;
  res.json(config);
}
