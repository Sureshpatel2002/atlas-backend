import { Router } from 'express';
import { validateRequest } from '@/common/middleware/errors';
import { requireAuth } from '@/common/middleware/auth';
import { authController } from './controller';
import { authValidation } from './validation';

const router = Router();

// Public routes
router.post('/register', validateRequest(authValidation.register), authController.register);
router.post('/login', validateRequest(authValidation.login), authController.login);
router.post('/refresh', authController.refreshToken);
router.post('/verify-email', validateRequest(authValidation.verifyEmail), authController.verifyEmail);
router.post('/forgot-password', validateRequest(authValidation.forgotPassword), authController.forgotPassword);
router.post('/reset-password', validateRequest(authValidation.resetPassword), authController.resetPassword);

// Protected routes
router.post('/logout', requireAuth, authController.logout);
router.post('/change-password', requireAuth, validateRequest(authValidation.changePassword), authController.changePassword);
router.get('/me', requireAuth, authController.getProfile);
router.patch('/me', requireAuth, validateRequest(authValidation.updateProfile), authController.updateProfile);

export default router;
