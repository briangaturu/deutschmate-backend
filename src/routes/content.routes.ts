import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import * as contentService from '../services/content.service.js';

const router = Router();
router.use(requireAuth);
const param = (value: string | string[]) => Array.isArray(value) ? value[0] : value;

router.get('/levels', asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await contentService.listLevels() });
}));

router.get('/learning-paths', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await contentService.getLearningPaths(req.user!.id) });
}));

router.get('/lessons/:lessonId', asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await contentService.getLessonById(param(req.params.lessonId), req.user!.id),
  });
}));

router.get('/vocabulary', asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await contentService.listVocabulary({
      levelCode: typeof req.query.levelCode === 'string' ? req.query.levelCode : undefined,
      lessonId: typeof req.query.lessonId === 'string' ? req.query.lessonId : undefined,
      dueOnly: req.query.dueOnly === 'true',
      userId: req.user!.id,
    }),
  });
}));

router.get('/grammar', asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await contentService.listGrammarTopics(
      typeof req.query.levelCode === 'string' ? req.query.levelCode : undefined,
    ),
  });
}));

router.get('/grammar/:slug', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await contentService.getGrammarTopic(param(req.params.slug)) });
}));

router.get('/practice', asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: await contentService.listPracticeExercises({
      type: typeof req.query.type === 'string' ? req.query.type : undefined,
      levelCode: typeof req.query.levelCode === 'string' ? req.query.levelCode : undefined,
    }),
  });
}));

router.get('/practice/:exerciseId', asyncHandler(async (req, res) => {
  res.json({ success: true, data: await contentService.getExerciseForQuiz(param(req.params.exerciseId)) });
}));

router.get('/scenarios', asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await contentService.listScenarios() });
}));

export default router;
