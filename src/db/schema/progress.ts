import {
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { vocabularyStatusEnum } from './enums.js';
import { exercises, lessons, vocabulary } from './content.js';
import { users } from './users.js';

export const lessonProgress = pgTable(
  'lesson_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    lessonId: uuid('lesson_id')
      .notNull()
      .references(() => lessons.id, { onDelete: 'cascade' }),
    completed: integer('completed').notNull().default(0),
    scorePercent: numeric('score_percent', { precision: 5, scale: 2 }),
    timeSpentSeconds: integer('time_spent_seconds').notNull().default(0),
    lastAccessedAt: timestamp('last_accessed_at', { withTimezone: true }).defaultNow().notNull(),
    completedAt: timestamp('completed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('lesson_progress_user_lesson_uidx').on(table.userId, table.lessonId),
    index('lesson_progress_user_id_idx').on(table.userId),
  ],
);

export const vocabularyProgress = pgTable(
  'vocabulary_progress',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    vocabularyId: uuid('vocabulary_id')
      .notNull()
      .references(() => vocabulary.id, { onDelete: 'cascade' }),
    status: vocabularyStatusEnum('status').notNull().default('new'),
    easeFactor: numeric('ease_factor', { precision: 4, scale: 2 }).notNull().default('2.50'),
    intervalDays: integer('interval_days').notNull().default(0),
    repetitions: integer('repetitions').notNull().default(0),
    nextReviewAt: timestamp('next_review_at', { withTimezone: true }),
    lastReviewedAt: timestamp('last_reviewed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('vocabulary_progress_user_vocab_uidx').on(table.userId, table.vocabularyId),
    index('vocabulary_progress_next_review_idx').on(table.nextReviewAt),
  ],
);

export const quizAttempts = pgTable(
  'quiz_attempts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    exerciseId: uuid('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'cascade' }),
    score: integer('score').notNull().default(0),
    maxScore: integer('max_score').notNull().default(0),
    answers: jsonb('answers')
      .$type<Array<{ questionId: string; answer: string; correct: boolean }>>()
      .notNull()
      .default([]),
    completedAt: timestamp('completed_at', { withTimezone: true }).defaultNow().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('quiz_attempts_user_id_idx').on(table.userId),
    index('quiz_attempts_exercise_id_idx').on(table.exerciseId),
  ],
);

export const learningStreaks = pgTable(
  'learning_streaks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .unique()
      .references(() => users.id, { onDelete: 'cascade' }),
    currentStreak: integer('current_streak').notNull().default(0),
    longestStreak: integer('longest_streak').notNull().default(0),
    lastActivityDate: date('last_activity_date'),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
);

export const dailyGoals = pgTable(
  'daily_goals',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    goalDate: date('goal_date').notNull(),
    targetMinutes: integer('target_minutes').notNull().default(15),
    minutesCompleted: integer('minutes_completed').notNull().default(0),
    lessonsCompleted: integer('lessons_completed').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('daily_goals_user_date_uidx').on(table.userId, table.goalDate),
    index('daily_goals_user_id_idx').on(table.userId),
  ],
);

export const learningActivity = pgTable(
  'learning_activity',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    activityType: text('activity_type').notNull(),
    title: text('title').notNull(),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().default({}),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('learning_activity_user_id_idx').on(table.userId)],
);
