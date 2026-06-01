import { Router } from 'express';
import authRoutes from './auth.routes.js';
import categoriaRoutes from './categoria.routes.js';
import productoRoutes from './producto.routes.js';
import clienteRoutes from './cliente.routes.js';
import usuarioRoutes from './usuario.routes.js';
import ventaRoutes from './venta.routes.js';
import reparacionRoutes from './reparacion.routes.js';
import licenciaRoutes from './licencia.routes.js';
import reporteRoutes from './reporte.routes.js';
import configuracionRoutes from './configuracion.routes.js';
import publicoRoutes from './publico.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/categorias', categoriaRoutes);
router.use('/productos', productoRoutes);
router.use('/clientes', clienteRoutes);
router.use('/usuarios', usuarioRoutes);
router.use('/ventas', ventaRoutes);
router.use('/reparaciones', reparacionRoutes);
router.use('/licencias', licenciaRoutes);
router.use('/reportes', reporteRoutes);
router.use('/configuracion', configuracionRoutes);
router.use('/publico', publicoRoutes);

export default router;
