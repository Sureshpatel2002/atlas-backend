import { Router } from 'express';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ message: 'Subscriptions route - to be implemented' });
});

export default router;
