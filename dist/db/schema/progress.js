"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.learningActivity = exports.dailyGoals = exports.learningStreaks = exports.quizAttempts = exports.vocabularyProgress = exports.lessonProgress = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const enums_js_1 = require("./enums.js");
const content_js_1 = require("./content.js");
const users_js_1 = require("./users.js");
exports.lessonProgress = (0, pg_core_1.pgTable)('lesson_progress', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id')
        .notNull()
        .references(() => users_js_1.users.id, { onDelete: 'cascade' }),
    lessonId: (0, pg_core_1.uuid)('lesson_id')
        .notNull()
        .references(() => content_js_1.lessons.id, { onDelete: 'cascade' }),
    completed: (0, pg_core_1.integer)('completed').notNull().default(0),
    scorePercent: (0, pg_core_1.numeric)('score_percent', { precision: 5, scale: 2 }),
    timeSpentSeconds: (0, pg_core_1.integer)('time_spent_seconds').notNull().default(0),
    lastAccessedAt: (0, pg_core_1.timestamp)('last_accessed_at', { withTimezone: true }).defaultNow().notNull(),
    completedAt: (0, pg_core_1.timestamp)('completed_at', { withTimezone: true }),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
    (0, pg_core_1.uniqueIndex)('lesson_progress_user_lesson_uidx').on(table.userId, table.lessonId),
    (0, pg_core_1.index)('lesson_progress_user_id_idx').on(table.userId),
]);
exports.vocabularyProgress = (0, pg_core_1.pgTable)('vocabulary_progress', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id')
        .notNull()
        .references(() => users_js_1.users.id, { onDelete: 'cascade' }),
    vocabularyId: (0, pg_core_1.uuid)('vocabulary_id')
        .notNull()
        .references(() => content_js_1.vocabulary.id, { onDelete: 'cascade' }),
    status: (0, enums_js_1.vocabularyStatusEnum)('status').notNull().default('new'),
    easeFactor: (0, pg_core_1.numeric)('ease_factor', { precision: 4, scale: 2 }).notNull().default('2.50'),
    intervalDays: (0, pg_core_1.integer)('interval_days').notNull().default(0),
    repetitions: (0, pg_core_1.integer)('repetitions').notNull().default(0),
    nextReviewAt: (0, pg_core_1.timestamp)('next_review_at', { withTimezone: true }),
    lastReviewedAt: (0, pg_core_1.timestamp)('last_reviewed_at', { withTimezone: true }),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
    (0, pg_core_1.uniqueIndex)('vocabulary_progress_user_vocab_uidx').on(table.userId, table.vocabularyId),
    (0, pg_core_1.index)('vocabulary_progress_next_review_idx').on(table.nextReviewAt),
]);
exports.quizAttempts = (0, pg_core_1.pgTable)('quiz_attempts', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id')
        .notNull()
        .references(() => users_js_1.users.id, { onDelete: 'cascade' }),
    exerciseId: (0, pg_core_1.uuid)('exercise_id')
        .notNull()
        .references(() => content_js_1.exercises.id, { onDelete: 'cascade' }),
    score: (0, pg_core_1.integer)('score').notNull().default(0),
    maxScore: (0, pg_core_1.integer)('max_score').notNull().default(0),
    answers: (0, pg_core_1.jsonb)('answers')
        .$type()
        .notNull()
        .default([]),
    completedAt: (0, pg_core_1.timestamp)('completed_at', { withTimezone: true }).defaultNow().notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
    (0, pg_core_1.index)('quiz_attempts_user_id_idx').on(table.userId),
    (0, pg_core_1.index)('quiz_attempts_exercise_id_idx').on(table.exerciseId),
]);
exports.learningStreaks = (0, pg_core_1.pgTable)('learning_streaks', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id')
        .notNull()
        .unique()
        .references(() => users_js_1.users.id, { onDelete: 'cascade' }),
    currentStreak: (0, pg_core_1.integer)('current_streak').notNull().default(0),
    longestStreak: (0, pg_core_1.integer)('longest_streak').notNull().default(0),
    lastActivityDate: (0, pg_core_1.date)('last_activity_date'),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.dailyGoals = (0, pg_core_1.pgTable)('daily_goals', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id')
        .notNull()
        .references(() => users_js_1.users.id, { onDelete: 'cascade' }),
    goalDate: (0, pg_core_1.date)('goal_date').notNull(),
    targetMinutes: (0, pg_core_1.integer)('target_minutes').notNull().default(15),
    minutesCompleted: (0, pg_core_1.integer)('minutes_completed').notNull().default(0),
    lessonsCompleted: (0, pg_core_1.integer)('lessons_completed').notNull().default(0),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
    (0, pg_core_1.uniqueIndex)('daily_goals_user_date_uidx').on(table.userId, table.goalDate),
    (0, pg_core_1.index)('daily_goals_user_id_idx').on(table.userId),
]);
exports.learningActivity = (0, pg_core_1.pgTable)('learning_activity', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id')
        .notNull()
        .references(() => users_js_1.users.id, { onDelete: 'cascade' }),
    activityType: (0, pg_core_1.text)('activity_type').notNull(),
    title: (0, pg_core_1.text)('title').notNull(),
    metadata: (0, pg_core_1.jsonb)('metadata').$type().default({}),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [(0, pg_core_1.index)('learning_activity_user_id_idx').on(table.userId)]);
//# sourceMappingURL=progress.js.map