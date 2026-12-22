import { z } from 'zod';

export const onboardingSchema = z.object({
  experienceLevel: z.enum(['beginner', 'intermediate', 'advanced']),
  currentLevel: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
  learningGoals: z.array(z.string().min(1).max(100)).max(10).default([]),
  dailyGoalMinutes: z.number().int().min(5).max(180).default(15),
  takePlacementTest: z.boolean().optional().default(false),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(150).optional(),
  experienceLevel: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  currentLevel: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
  placementTestTaken: z.boolean().optional(),
  learningGoals: z.array(z.string().min(1).max(100)).max(10).optional(),
  dailyGoalMinutes: z.number().int().min(5).max(180).optional(),
  preferredUiLanguage: z.enum(['en', 'de']).optional(),
  themePreference: z.enum(['light', 'dark', 'system']).optional(),
  notificationsEnabled: z.boolean().optional(),
});
