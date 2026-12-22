import { Router } from 'express';
import authRoutes from './auth.routes.js';
import healthRoutes from './health.routes.js';
import profileRoutes from './profile.routes.js';
import contentRoutes from './content.routes.js';
import progressRoutes from './progress.routes.js';
import aiRoutes from './ai.routes.js';

const router = Router();

router.use('/', healthRoutes);
router.use('/auth', authRoutes);
router.use('/profile', profileRoutes);
router.use('/', contentRoutes);
router.use('/progress', progressRoutes);
router.use('/ai', aiRoutes);

export default router;