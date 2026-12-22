import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { cefrLevelEnum, experienceLevelEnum } from './enums.js';
import { users } from './users.js';

export const learnerProfiles = pgTable('learner_profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: 'cascade' }),
  experienceLevel: experienceLevelEnum('experience_level').notNull().default('beginner'),
  currentLevel: cefrLevelEnum('current_level').notNull().default('A1'),
  learningGoals: text('learning_goals').array().notNull().default([]),
  dailyGoalMinutes: integer('daily_goal_minutes').notNull().default(15),
  preferredUiLanguage: varchar('preferred_ui_language', { length: 10 }).notNull().default('en'),
  themePreference: varchar('theme_preference', { length: 20 }).notNull().default('system'),
  notificationsEnabled: boolean('notifications_enabled').notNull().default(true),
  onboardingCompleted: boolean('onboarding_completed').notNull().default(false),
  placementTestTaken: boolean('placement_test_taken').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
