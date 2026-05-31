import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';

// Error de negocio controlado: throw new AppError('mensaje', 400)
export class AppError extends Error {
  constructor(mensaje, status = 400) {
    super(mensaje);
    this.name = 'AppError';
    this.status = status;
  }
}

export function notFound(req, res) {
  res.status(404).json({ error: 'Recurso no encontrado' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err instanceof ZodError) {
    return res.status(422).json({ error: 'Datos inválidos', detalles: err.flatten() });
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON inválido en el cuerpo de la petición' });
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({ error: 'Ya existe un registro con ese valor único', campo: err.meta?.target });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ error: 'Registro no encontrado' });
    }
    if (err.code === 'P2003') {
      return res.status(409).json({ error: 'Referencia inválida a otro registro' });
    }
  }
  console.error(err);
  res.status(500).json({ error: 'Error interno del servidor' });
}
