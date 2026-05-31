import { Router } from 'express';
import { z } from 'zod';
import * as ctrl from '../controllers/categoria.controller.js';
import { validar } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { ah } from '../lib/asyncHandler.js';

const router = Router();

const categoriaSchema = z.object({
  nombre: z.string().min(1).max(60),
  descripcion: z.string().max(255).optional(),
});

router.use(requireAuth);

router.get('/', ah(ctrl.listar));
router.post('/', requireRole('admin'), validar(categoriaSchema), ah(ctrl.crear));
router.put('/:id', requireRole('admin'), validar(categoriaSchema.partial()), ah(ctrl.actualizar));

export default router;
