import { Router } from 'express';
import * as ctrl from '../controllers/reparacion.controller.js';
import { ah } from '../lib/asyncHandler.js';

// Rutas públicas (sin autenticación). Solo lectura y datos no sensibles.
const router = Router();

router.get('/reparacion/:clave', ah(ctrl.consultaPublica));

export default router;
