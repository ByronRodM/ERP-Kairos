import { Router } from 'express';
import { z } from 'zod';
import * as ctrl from '../controllers/usuario.controller.js';
import { validar } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { ah } from '../lib/asyncHandler.js';

const router = Router();

const crearSchema = z.object({
  nombre: z.string().min(1).max(120),
  email: z.string().email(),
  rol: z.enum(['admin', 'vendedor', 'tecnico']),
  password: z.string().min(6),
});

const actualizarSchema = z.object({
  nombre: z.string().min(1).max(120).optional(),
  email: z.string().email().optional(),
  rol: z.enum(['admin', 'vendedor', 'tecnico']).optional(),
  activo: z.boolean().optional(),
  password: z.string().min(6).optional(),
});

router.use(requireAuth);

// Disponible para cualquier usuario autenticado (asignar técnico en órdenes).
router.get('/tecnicos', ah(ctrl.listarTecnicos));

// Gestión de usuarios: solo admin.
router.get('/', requireRole('admin'), ah(ctrl.listar));
router.post('/', requireRole('admin'), validar(crearSchema), ah(ctrl.crear));
router.put('/:id', requireRole('admin'), validar(actualizarSchema), ah(ctrl.actualizar));

export default router;
