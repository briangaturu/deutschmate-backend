import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { learnerProfiles } from '../db/schema/profiles.js';
import { users } from '../db/schema/users.js';
import { ApiError } from '../utils/ApiError.js';
import type { CefrLevel, ExperienceLevel } from '../utils/types.js';

const experienceToLevel: Record<ExperienceLevel, CefrLevel> = {
  beginner: 'A1',
  intermediate: 'B1',
  advanced: 'C1',
};

export async function completeOnboarding(
  userId: string,
  input: {
    experienceLevel: ExperienceLevel;
    currentLevel?: CefrLevel;
    learningGoals: string[];
    dailyGoalMinutes: number;
    takePlacementTest?: boolean;
  },
) {
  const currentLevel = input.currentLevel ?? experienceToLevel[input.experienceLevel];

  const [profile] = await db
    .update(learnerProfiles)
    .set({
      experienceLevel: input.experienceLevel,
      currentLevel,
      learningGoals: input.learningGoals,
      dailyGoalMinutes: input.dailyGoalMinutes,
      onboardingCompleted: true,
      placementTestTaken: Boolean(input.takePlacementTest),
      updatedAt: new Date(),
    })
    .where(eq(learnerProfiles.userId, userId))
    .returning();

  if (!profile) {
    throw new ApiError(404, 'Learner profile not found');
  }

  return profile;
}

export async function updateProfile(
  userId: string,
  input: {
    fullName?: string;
    experienceLevel?: ExperienceLevel;
    currentLevel?: CefrLevel;
    placementTestTaken?: boolean;
    learningGoals?: string[];
    dailyGoalMinutes?: number;
    preferredUiLanguage?: string;
    themePreference?: string;
    notificationsEnabled?: boolean;
  },
) {
  if (input.fullName) {
    await db
      .update(users)
      .set({ fullName: input.fullName, updatedAt: new Date() })
      .where(eq(users.id, userId));
  }

  const [profile] = await db
    .update(learnerProfiles)
    .set({
      ...(input.experienceLevel ? { experienceLevel: input.experienceLevel } : {}),
      ...(input.currentLevel ? { currentLevel: input.currentLevel } : {}),
      ...(input.placementTestTaken !== undefined
        ? { placementTestTaken: input.placementTestTaken }
        : {}),
      ...(input.learningGoals ? { learningGoals: input.learningGoals } : {}),
      ...(input.dailyGoalMinutes !== undefined
        ? { dailyGoalMinutes: input.dailyGoalMinutes }
        : {}),
      ...(input.preferredUiLanguage
        ? { preferredUiLanguage: input.preferredUiLanguage }
        : {}),
      ...(input.themePreference ? { themePreference: input.themePreference } : {}),
      ...(input.notificationsEnabled !== undefined
        ? { notificationsEnabled: input.notificationsEnabled }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(learnerProfiles.userId, userId))
    .returning();

  if (!profile) {
    throw new ApiError(404, 'Learner profile not found');
  }

  return profile;
}
