import { Router } from 'express';
import authRoutes from './auth.routes.js';
import categoriaRoutes from './categoria.routes.js';
import productoRoutes from './producto.routes.js';
import clienteRoutes from './cliente.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/categorias', categoriaRoutes);
router.use('/productos', productoRoutes);
router.use('/clientes', clienteRoutes);

export default router;
