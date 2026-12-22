import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import {
  cefrLevelEnum,
  contentStatusEnum,
  exerciseTypeEnum,
  nounGenderEnum,
} from './enums.js';

export const languageLevels = pgTable('language_levels', {
  id: uuid('id').defaultRandom().primaryKey(),
  code: cefrLevelEnum('code').notNull().unique(),
  name: varchar('name', { length: 100 }).notNull(),
  description: text('description').notNull(),
  sortOrder: integer('sort_order').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const courses = pgTable(
  'courses',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    levelId: uuid('level_id')
      .notNull()
      .references(() => languageLevels.id, { onDelete: 'cascade' }),
    slug: varchar('slug', { length: 120 }).notNull().unique(),
    title: varchar('title', { length: 200 }).notNull(),
    description: text('description').notNull(),
    status: contentStatusEnum('status').notNull().default('planned'),
    sortOrder: integer('sort_order').notNull().default(0),
    estimatedMinutes: integer('estimated_minutes').notNull().default(60),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('courses_level_id_idx').on(table.levelId)],
);

export const modules = pgTable(
  'modules',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    courseId: uuid('course_id')
      .notNull()
      .references(() => courses.id, { onDelete: 'cascade' }),
    slug: varchar('slug', { length: 120 }).notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    description: text('description').notNull(),
    status: contentStatusEnum('status').notNull().default('planned'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('modules_course_id_idx').on(table.courseId),
    index('modules_course_slug_idx').on(table.courseId, table.slug),
  ],
);

export const lessons = pgTable(
  'lessons',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    moduleId: uuid('module_id')
      .notNull()
      .references(() => modules.id, { onDelete: 'cascade' }),
    slug: varchar('slug', { length: 120 }).notNull(),
    title: varchar('title', { length: 200 }).notNull(),
    summary: text('summary').notNull(),
    status: contentStatusEnum('status').notNull().default('draft'),
    sortOrder: integer('sort_order').notNull().default(0),
    estimatedMinutes: integer('estimated_minutes').notNull().default(15),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('lessons_module_id_idx').on(table.moduleId),
    index('lessons_module_slug_idx').on(table.moduleId, table.slug),
  ],
);

export const lessonContent = pgTable('lesson_content', {
  id: uuid('id').defaultRandom().primaryKey(),
  lessonId: uuid('lesson_id')
    .notNull()
    .unique()
    .references(() => lessons.id, { onDelete: 'cascade' }),
  explanation: text('explanation').notNull(),
  grammarNotes: text('grammar_notes'),
  examples: jsonb('examples').$type<Array<{ de: string; en: string }>>().notNull().default([]),
  audioText: text('audio_text'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const vocabulary = pgTable(
  'vocabulary',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    levelId: uuid('level_id').references(() => languageLevels.id, { onDelete: 'set null' }),
    lessonId: uuid('lesson_id').references(() => lessons.id, { onDelete: 'set null' }),
    german: varchar('german', { length: 150 }).notNull(),
    english: varchar('english', { length: 200 }).notNull(),
    gender: nounGenderEnum('gender').notNull().default('none'),
    plural: varchar('plural', { length: 150 }),
    exampleDe: text('example_de'),
    exampleEn: text('example_en'),
    audioText: text('audio_text'),
    tags: text('tags').array().notNull().default([]),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('vocabulary_level_id_idx').on(table.levelId),
    index('vocabulary_lesson_id_idx').on(table.lessonId),
    index('vocabulary_german_idx').on(table.german),
  ],
);

export const grammarTopics = pgTable(
  'grammar_topics',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: varchar('slug', { length: 120 }).notNull().unique(),
    title: varchar('title', { length: 200 }).notNull(),
    levelCode: cefrLevelEnum('level_code').notNull().default('A1'),
    summary: text('summary').notNull(),
    explanation: text('explanation').notNull(),
    examples: jsonb('examples').$type<Array<{ de: string; en: string }>>().notNull().default([]),
    status: contentStatusEnum('status').notNull().default('published'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('grammar_topics_level_code_idx').on(table.levelCode)],
);

export const exercises = pgTable(
  'exercises',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    lessonId: uuid('lesson_id').references(() => lessons.id, { onDelete: 'cascade' }),
    grammarTopicId: uuid('grammar_topic_id').references(() => grammarTopics.id, {
      onDelete: 'set null',
    }),
    title: varchar('title', { length: 200 }).notNull(),
    type: exerciseTypeEnum('type').notNull(),
    instructions: text('instructions').notNull(),
    levelCode: cefrLevelEnum('level_code').notNull().default('A1'),
    status: contentStatusEnum('status').notNull().default('published'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('exercises_lesson_id_idx').on(table.lessonId),
    index('exercises_type_idx').on(table.type),
  ],
);

export const questions = pgTable(
  'questions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    exerciseId: uuid('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'cascade' }),
    prompt: text('prompt').notNull(),
    options: jsonb('options').$type<string[]>().default([]),
    correctAnswer: text('correct_answer').notNull(),
    explanation: text('explanation'),
    audioText: text('audio_text'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('questions_exercise_id_idx').on(table.exerciseId)],
);

export const conversationScenarios = pgTable('conversation_scenarios', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  title: varchar('title', { length: 200 }).notNull(),
  description: text('description').notNull(),
  levelCode: cefrLevelEnum('level_code').notNull().default('A1'),
  systemPromptHint: text('system_prompt_hint').notNull(),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
