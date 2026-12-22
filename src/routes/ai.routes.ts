import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as tutorService from '../services/ai/tutor.service.js';

const router = Router();
router.use(requireAuth);
const param = (value: string | string[]) => Array.isArray(value) ? value[0] : value;

router.get('/sessions', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await tutorService.listSessions(req.user!.id) });
}));

router.post(
  '/sessions',
  validate(z.object({
    title: z.string().optional(),
    mode: z.enum(['free_chat', 'scenario', 'grammar_help', 'writing_correction']).optional(),
    levelCode: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
    scenarioId: z.string().uuid().optional(),
  })),
  asyncHandler(async (req, res) => {
    res.json({ success: true, data: await tutorService.createSession(req.user!.id, req.body) });
  }),
);

router.get('/sessions/:sessionId', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await tutorService.getSession(req.user!.id, param(req.params.sessionId)) });
}));

router.post(
  '/sessions/:sessionId/messages',
  validate(z.object({ content: z.string().trim().min(1).max(4000) })),
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      data: await tutorService.sendMessage(req.user!.id, param(req.params.sessionId), req.body.content),
    });
  }),
);

router.post(
  '/correct',
  validate(z.object({ text: z.string().trim().min(1).max(4000), levelCode: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional() })),
  asyncHandler(async (req, res) => {
    res.json({ success: true, data: await tutorService.correctWriting(req.user!.id, req.body.text, req.body.levelCode) });
  }),
);

router.post(
  '/explain',
  validate(z.object({ topic: z.string().trim().min(1).max(500), levelCode: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional() })),
  asyncHandler(async (req, res) => {
    res.json({ success: true, data: await tutorService.explainGrammar(req.user!.id, req.body.topic, req.body.levelCode) });
  }),
);

router.get('/recommendations', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await tutorService.getRecommendations(req.user!.id) });
}));

export default router;
