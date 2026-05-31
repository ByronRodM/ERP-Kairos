import { Router } from 'express';
import { z } from 'zod';
import * as ctrl from '../controllers/producto.controller.js';
import { validar } from '../middleware/validate.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { ah } from '../lib/asyncHandler.js';

const router = Router();

const productoSchema = z.object({
  categoriaId: z.number().int().positive(),
  sku: z.string().min(1).max(40),
  nombre: z.string().min(1).max(120),
  descripcion: z.string().max(500).optional(),
  precioCompra: z.number().nonnegative().optional(),
  precioVenta: z.number().nonnegative().optional(),
  stock: z.number().int().nonnegative().optional(),
  stockMinimo: z.number().int().nonnegative().optional(),
});

router.use(requireAuth);

router.get('/', ah(ctrl.listar));
router.get('/:id', ah(ctrl.obtener));
router.post('/', requireRole('admin', 'vendedor'), validar(productoSchema), ah(ctrl.crear));
router.put('/:id', requireRole('admin', 'vendedor'), validar(productoSchema.partial()), ah(ctrl.actualizar));
router.delete('/:id', requireRole('admin'), ah(ctrl.eliminar));

export default router;
