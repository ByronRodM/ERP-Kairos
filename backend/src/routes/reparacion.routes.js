import { Router } from 'express';
import { z } from 'zod';
import * as ctrl from '../controllers/reparacion.controller.js';
import { validar } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { ah } from '../lib/asyncHandler.js';

const router = Router();

const ESTADOS = ['recibido', 'en_diagnostico', 'en_reparacion', 'listo', 'entregado'];

const crearSchema = z.object({
  clienteId: z.number().int().positive(),
  tecnicoId: z.number().int().positive().optional().nullable(),
  equipoTipo: z.string().min(1).max(60),
  equipoMarca: z.string().max(60).optional(),
  equipoModelo: z.string().max(60).optional(),
  imeiSerie: z.string().max(60).optional(),
  fallaReportada: z.string().min(1).max(500),
  accesoriosEntregados: z.string().max(255).optional(),
  costoManoObra: z.number().nonnegative().optional(),
  notas: z.string().max(500).optional(),
});

const actualizarSchema = z.object({
  tecnicoId: z.number().int().positive().optional().nullable(),
  diagnostico: z.string().max(500).optional(),
  costoManoObra: z.number().nonnegative().optional(),
  notas: z.string().max(500).optional(),
});

const estadoSchema = z.object({
  estado: z.enum(ESTADOS),
  comentario: z.string().max(255).optional(),
});

const refaccionSchema = z.object({
  productoId: z.number().int().positive(),
  cantidad: z.number().int().positive(),
});

router.use(requireAuth);

router.get('/', ah(ctrl.listar));
router.get('/:id', ah(ctrl.obtener));
router.post('/', validar(crearSchema), ah(ctrl.crear));
router.patch('/:id', validar(actualizarSchema), ah(ctrl.actualizar));
router.delete('/:id', requireRole('admin'), ah(ctrl.eliminar));
router.post('/:id/estado', validar(estadoSchema), ah(ctrl.cambiarEstado));
router.post(
  '/:id/refacciones',
  requireRole('admin', 'tecnico'),
  validar(refaccionSchema),
  ah(ctrl.agregarRefaccion),
);

export default router;
