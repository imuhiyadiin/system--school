import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { validateRequest } from '../middleware/validation.middleware';
import { registerSchema, loginSchema, verifySchema } from '../models/schemas';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', validateRequest(registerSchema), AuthController.register);
router.post('/login', validateRequest(loginSchema), AuthController.login);
router.post('/verify', validateRequest(verifySchema), AuthController.verify);
router.post('/logout', AuthController.logout);
router.get('/me', authenticate, AuthController.me);

export default router;
