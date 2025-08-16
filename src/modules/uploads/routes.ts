import { Router } from 'express';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ message: 'Uploads route - to be implemented' });
});

export default router;
