import { Router } from 'express';
import { z } from 'zod';
import * as ctrl from '../controllers/licencia.controller.js';
import * as tipoCtrl from '../controllers/tipoLicencia.controller.js';
import { validar } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { ah } from '../lib/asyncHandler.js';

const router = Router();

const tipoSchema = z.object({
  nombre: z.string().min(1).max(120),
  descripcion: z.string().max(255).optional(),
  duracionDias: z.number().int().positive(),
  precio: z.number().nonnegative().optional(),
});

const licenciaSchema = z.object({
  tipoLicenciaId: z.number().int().positive(),
  clienteId: z.number().int().positive(),
  claveIdentificador: z.string().max(120).optional(),
  fechaInicio: z.string().optional(),
  fechaVencimiento: z.string().optional(),
  ventaId: z.number().int().positive().optional().nullable(),
  notas: z.string().max(500).optional(),
});

router.use(requireAuth);

// Catálogo de tipos de licencia.
router.get('/tipos', ah(tipoCtrl.listar));
router.post('/tipos', requireRole('admin'), validar(tipoSchema), ah(tipoCtrl.crear));
router.put('/tipos/:id', requireRole('admin'), validar(tipoSchema.partial()), ah(tipoCtrl.actualizar));

// Licencias asignadas a clientes.
router.get('/', ah(ctrl.listar));
router.post('/', validar(licenciaSchema), ah(ctrl.crear));
router.put('/:id', validar(licenciaSchema.partial()), ah(ctrl.actualizar));

export default router;
