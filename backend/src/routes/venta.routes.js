import { Router } from 'express';
import { z } from 'zod';
import * as ctrl from '../controllers/venta.controller.js';
import { validar } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { ah } from '../lib/asyncHandler.js';

const router = Router();

const ventaSchema = z.object({
  clienteId: z.number().int().positive().optional().nullable(),
  metodoPago: z.enum(['efectivo', 'tarjeta', 'transferencia']),
  descuento: z.number().nonnegative().optional(),
  items: z
    .array(
      z.object({
        productoId: z.number().int().positive(),
        cantidad: z.number().int().positive(),
      }),
    )
    .min(1),
});

router.use(requireAuth);

router.get('/', ah(ctrl.listar));
router.get('/:id', ah(ctrl.obtener));
router.post('/', requireRole('admin', 'vendedor'), validar(ventaSchema), ah(ctrl.crear));

export default router;
