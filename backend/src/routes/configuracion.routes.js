import { Router } from 'express';
import * as ctrl from '../controllers/configuracion.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { ah } from '../lib/asyncHandler.js';

const router = Router();

router.use(requireAuth);

router.get('/', ah(ctrl.obtener));
router.put('/', requireRole('admin'), ah(ctrl.actualizar));

export default router;
