import { Router } from 'express';
import * as ctrl from '../controllers/reporte.controller.js';
import * as alerta from '../controllers/alerta.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { ah } from '../lib/asyncHandler.js';

const router = Router();

router.use(requireAuth);

router.get('/ventas-por-categoria', ah(ctrl.ventasPorCategoria));
router.get('/ingresos', ah(ctrl.ingresos));
router.get('/reparaciones-por-estado', ah(ctrl.reparacionesPorEstado));
router.get('/rotacion-inventario', ah(ctrl.rotacionInventario));
router.get('/alertas', ah(alerta.panel));

export default router;
