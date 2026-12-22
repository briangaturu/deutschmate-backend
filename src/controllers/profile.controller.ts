import type { Request, Response } from 'express';
import * as profileService from '../services/profile.service.js';
import * as authService from '../services/auth.service.js';

export async function completeOnboarding(req: Request, res: Response) {
  const profile = await profileService.completeOnboarding(req.user!.id, req.body);
  res.json({ success: true, data: profile });
}

export async function updateProfile(req: Request, res: Response) {
  await profileService.updateProfile(req.user!.id, req.body);
  const me = await authService.getMe(req.user!.id);
  res.json({ success: true, data: me });
}
