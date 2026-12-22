import { Router } from 'express';
import { getHealth, getRoot } from '../controllers/health.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', getRoot);
router.get('/health', asyncHandler(getHealth));

export default router;
