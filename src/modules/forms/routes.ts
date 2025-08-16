import { Router } from 'express';

const router = Router();

router.get('/', (_req: any, res: any) => {
  res.json({ message: 'Forms route - to be implemented' });
});

export default router;
