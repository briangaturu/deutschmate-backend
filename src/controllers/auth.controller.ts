import type { Request, Response } from 'express';
import * as authService from '../services/auth.service.js';

export async function register(req: Request, res: Response) {
  const result = await authService.registerUser(req.body);
  res.status(201).json({ success: true, data: result });
}

export async function login(req: Request, res: Response) {
  const result = await authService.loginUser(req.body);
  res.json({ success: true, data: result });
}

export async function logout(req: Request, res: Response) {
  await authService.logoutUser(req.body.refreshToken);
  res.json({ success: true, message: 'Logged out' });
}

export async function refresh(req: Request, res: Response) {
  const result = await authService.refreshSession(req.body.refreshToken);
  res.json({ success: true, data: result });
}

export async function me(req: Request, res: Response) {
  const result = await authService.getMe(req.user!.id);
  res.json({ success: true, data: result });
}

export async function verifyEmail(req: Request, res: Response) {
  const result = await authService.verifyEmail(req.body.token);
  res.json({ success: true, data: result });
}

export async function forgotPassword(req: Request, res: Response) {
  const result = await authService.forgotPassword(req.body.email);
  res.json({
    success: true,
    message: 'If that email exists, reset instructions were generated.',
    data: result,
  });
}

export async function resetPassword(req: Request, res: Response) {
  const result = await authService.resetPassword(req.body);
  res.json({ success: true, data: result });
}

export async function changePassword(req: Request, res: Response) {
  const result = await authService.changePassword(req.user!.id, req.body);
  res.json({ success: true, data: result });
}
