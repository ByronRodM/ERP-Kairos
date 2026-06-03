import { Router } from 'express';
import { z } from 'zod';
import * as ctrl from '../controllers/cliente.controller.js';
import { validar } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { ah } from '../lib/asyncHandler.js';

const router = Router();

const clienteSchema = z.object({
  nombre: z.string().min(1).max(120),
  telefono: z.string().max(30).optional(),
  email: z.string().email().max(120).optional().or(z.literal('')),
  direccion: z.string().max(255).optional(),
  notas: z.string().max(500).optional(),
});

router.use(requireAuth);

router.get('/', ah(ctrl.listar));
router.get('/:id', ah(ctrl.obtener));
router.post('/', validar(clienteSchema), ah(ctrl.crear));
router.put('/:id', validar(clienteSchema.partial()), ah(ctrl.actualizar));
router.delete('/:id', requireRole('admin'), ah(ctrl.eliminar));

export default router;
