import { Router } from 'express';
import * as profileController from '../controllers/profile.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { onboardingSchema, updateProfileSchema } from '../validators/profile.validators.js';

const router = Router();

router.use(requireAuth);

router.post(
  '/onboarding',
  validate(onboardingSchema),
  asyncHandler(profileController.completeOnboarding),
);
router.patch('/', validate(updateProfileSchema), asyncHandler(profileController.updateProfile));

export default router;
