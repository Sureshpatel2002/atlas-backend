import { Router } from 'express';
import { requireAuth, requireRole } from '@/common/middleware/auth';

const router = Router();

// Placeholder routes - to be implemented
router.get('/', requireAuth, requireRole('ADMIN'), (_req, res) => {
  res.json({ message: 'Users route - to be implemented' });
});

export default router;
