import { prisma } from '../lib/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { estadoPorVencimiento, sumarDias } from '../lib/fechas.js';
import { getConfigInt } from '../lib/config.js';

// Adjunta el estado calculado al vuelo (no se confía en el almacenado).
function conEstado(licencia, diasAlerta) {
  return { ...licencia, estado: estadoPorVencimiento(licencia.fechaVencimiento, diasAlerta) };
}

// GET /api/licencias?estado=&clienteId=
export async function listar(req, res) {
  const { estado, clienteId } = req.query;
  const diasAlerta = await getConfigInt('dias_alerta_licencia', 7);
  const where = {};
  if (clienteId) where.clienteId = Number(clienteId);

  const licencias = await prisma.licencia.findMany({
    where,
    orderBy: { fechaVencimiento: 'asc' },
    include: {
      tipoLicencia: { select: { id: true, nombre: true } },
      cliente: { select: { id: true, nombre: true } },
    },
  });

  let resultado = licencias.map((l) => conEstado(l, diasAlerta));
  if (estado) resultado = resultado.filter((l) => l.estado === estado);
  res.json(resultado);
}

// POST /api/licencias
// Si no se envía fechaVencimiento, se calcula con la duración del tipo.
export async function crear(req, res) {
  const { tipoLicenciaId, clienteId, claveIdentificador, fechaInicio, fechaVencimiento, ventaId, notas } = req.body;

  const tipo = await prisma.tipoLicencia.findUnique({ where: { id: tipoLicenciaId } });
  if (!tipo) throw new AppError('Tipo de licencia no encontrado', 404);

  const inicio = fechaInicio ? new Date(fechaInicio) : new Date();
  const vence = fechaVencimiento ? new Date(fechaVencimiento) : sumarDias(inicio, tipo.duracionDias);

  const licencia = await prisma.licencia.create({
    data: {
      tipoLicenciaId,
      clienteId,
      claveIdentificador: claveIdentificador ?? null,
      fechaInicio: inicio,
      fechaVencimiento: vence,
      estado: estadoPorVencimiento(vence),
      ventaId: ventaId ?? null,
      notas: notas ?? null,
    },
    include: { tipoLicencia: true, cliente: { select: { id: true, nombre: true } } },
  });
  res.status(201).json(licencia);
}

export async function actualizar(req, res) {
  const id = Number(req.params.id);
  const data = { ...req.body };
  if (data.fechaInicio) data.fechaInicio = new Date(data.fechaInicio);
  if (data.fechaVencimiento) {
    data.fechaVencimiento = new Date(data.fechaVencimiento);
    data.estado = estadoPorVencimiento(data.fechaVencimiento);
  }
  const licencia = await prisma.licencia.update({ where: { id }, data });
  res.json(licencia);
}
