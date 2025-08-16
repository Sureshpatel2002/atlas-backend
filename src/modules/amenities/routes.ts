import { Router } from 'express';

const router = Router();

router.get('/', (_req, res) => {
  res.json({ message: 'Amenities route - to be implemented' });
});

export default router;
