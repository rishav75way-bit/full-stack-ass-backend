import { Router } from 'express';
import {
  register,
  verifyEmailController,
  login,
  refresh,
  logout,
} from './auth.controller';
import { validate } from '../../common/middlewares/validate.middleware';
import {
  registerSchema,
  loginSchema,
} from './auth.validators';

export const authRoutes = Router();

authRoutes.post('/register', validate(registerSchema), register);
authRoutes.get('/verify-email', verifyEmailController);
authRoutes.post('/login', validate(loginSchema), login);
authRoutes.post('/refresh', refresh);
authRoutes.post('/logout', logout);