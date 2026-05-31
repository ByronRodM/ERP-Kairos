import { Router } from 'express';
import { z } from 'zod';
import { login, me } from '../controllers/auth.controller.js';
import { validar } from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { ah } from '../lib/asyncHandler.js';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/login', validar(loginSchema), ah(login));
router.get('/me', requireAuth, ah(me));

export default router;
