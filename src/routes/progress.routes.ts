import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as progressService from '../services/progress.service.js';

const router = Router();
router.use(requireAuth);
const param = (value: string | string[]) => Array.isArray(value) ? value[0] : value;

router.get('/dashboard', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await progressService.getDashboard(req.user!.id) });
}));

router.get('/analytics', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await progressService.getAnalytics(req.user!.id) });
}));

router.get('/mistakes', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await progressService.getMistakes(req.user!.id) });
}));

router.post(
  '/reports',
  validate(z.object({
    itemType: z.enum(['lesson', 'question']),
    itemId: z.string().uuid(),
    message: z.string().trim().min(5).max(1000),
  })),
  asyncHandler(async (req, res) => {
    res.status(201).json({
      success: true,
      data: await progressService.reportMistake(req.user!.id, req.body),
    });
  }),
);

router.post(
  '/lessons/:lessonId/complete',
  validate(z.object({ scorePercent: z.number().min(0).max(100).optional(), timeSpentSeconds: z.number().int().min(0).optional() })),
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      data: await progressService.completeLesson(req.user!.id, param(req.params.lessonId), req.body),
    });
  }),
);

router.post(
  '/quizzes/:exerciseId/submit',
  validate(z.object({ answers: z.array(z.object({ questionId: z.string(), answer: z.string() })) })),
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      data: await progressService.submitQuiz(req.user!.id, param(req.params.exerciseId), req.body.answers),
    });
  }),
);

router.post(
  '/vocabulary/:vocabularyId/review',
  validate(z.object({ remembered: z.boolean() })),
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      data: await progressService.reviewVocabulary(req.user!.id, param(req.params.vocabularyId), req.body.remembered),
    });
  }),
);

export default router;
