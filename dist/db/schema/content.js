"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.conversationScenarios = exports.questions = exports.exercises = exports.grammarTopics = exports.vocabulary = exports.lessonContent = exports.lessons = exports.modules = exports.courses = exports.languageLevels = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const enums_js_1 = require("./enums.js");
exports.languageLevels = (0, pg_core_1.pgTable)('language_levels', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    code: (0, enums_js_1.cefrLevelEnum)('code').notNull().unique(),
    name: (0, pg_core_1.varchar)('name', { length: 100 }).notNull(),
    description: (0, pg_core_1.text)('description').notNull(),
    sortOrder: (0, pg_core_1.integer)('sort_order').notNull(),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.courses = (0, pg_core_1.pgTable)('courses', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    levelId: (0, pg_core_1.uuid)('level_id')
        .notNull()
        .references(() => exports.languageLevels.id, { onDelete: 'cascade' }),
    slug: (0, pg_core_1.varchar)('slug', { length: 120 }).notNull().unique(),
    title: (0, pg_core_1.varchar)('title', { length: 200 }).notNull(),
    description: (0, pg_core_1.text)('description').notNull(),
    status: (0, enums_js_1.contentStatusEnum)('status').notNull().default('planned'),
    sortOrder: (0, pg_core_1.integer)('sort_order').notNull().default(0),
    estimatedMinutes: (0, pg_core_1.integer)('estimated_minutes').notNull().default(60),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [(0, pg_core_1.index)('courses_level_id_idx').on(table.levelId)]);
exports.modules = (0, pg_core_1.pgTable)('modules', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    courseId: (0, pg_core_1.uuid)('course_id')
        .notNull()
        .references(() => exports.courses.id, { onDelete: 'cascade' }),
    slug: (0, pg_core_1.varchar)('slug', { length: 120 }).notNull(),
    title: (0, pg_core_1.varchar)('title', { length: 200 }).notNull(),
    description: (0, pg_core_1.text)('description').notNull(),
    status: (0, enums_js_1.contentStatusEnum)('status').notNull().default('planned'),
    sortOrder: (0, pg_core_1.integer)('sort_order').notNull().default(0),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
    (0, pg_core_1.index)('modules_course_id_idx').on(table.courseId),
    (0, pg_core_1.index)('modules_course_slug_idx').on(table.courseId, table.slug),
]);
exports.lessons = (0, pg_core_1.pgTable)('lessons', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    moduleId: (0, pg_core_1.uuid)('module_id')
        .notNull()
        .references(() => exports.modules.id, { onDelete: 'cascade' }),
    slug: (0, pg_core_1.varchar)('slug', { length: 120 }).notNull(),
    title: (0, pg_core_1.varchar)('title', { length: 200 }).notNull(),
    summary: (0, pg_core_1.text)('summary').notNull(),
    status: (0, enums_js_1.contentStatusEnum)('status').notNull().default('draft'),
    sortOrder: (0, pg_core_1.integer)('sort_order').notNull().default(0),
    estimatedMinutes: (0, pg_core_1.integer)('estimated_minutes').notNull().default(15),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
    (0, pg_core_1.index)('lessons_module_id_idx').on(table.moduleId),
    (0, pg_core_1.index)('lessons_module_slug_idx').on(table.moduleId, table.slug),
]);
exports.lessonContent = (0, pg_core_1.pgTable)('lesson_content', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    lessonId: (0, pg_core_1.uuid)('lesson_id')
        .notNull()
        .unique()
        .references(() => exports.lessons.id, { onDelete: 'cascade' }),
    explanation: (0, pg_core_1.text)('explanation').notNull(),
    grammarNotes: (0, pg_core_1.text)('grammar_notes'),
    examples: (0, pg_core_1.jsonb)('examples').$type().notNull().default([]),
    audioText: (0, pg_core_1.text)('audio_text'),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
exports.vocabulary = (0, pg_core_1.pgTable)('vocabulary', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    levelId: (0, pg_core_1.uuid)('level_id').references(() => exports.languageLevels.id, { onDelete: 'set null' }),
    lessonId: (0, pg_core_1.uuid)('lesson_id').references(() => exports.lessons.id, { onDelete: 'set null' }),
    german: (0, pg_core_1.varchar)('german', { length: 150 }).notNull(),
    english: (0, pg_core_1.varchar)('english', { length: 200 }).notNull(),
    gender: (0, enums_js_1.nounGenderEnum)('gender').notNull().default('none'),
    plural: (0, pg_core_1.varchar)('plural', { length: 150 }),
    exampleDe: (0, pg_core_1.text)('example_de'),
    exampleEn: (0, pg_core_1.text)('example_en'),
    audioText: (0, pg_core_1.text)('audio_text'),
    tags: (0, pg_core_1.text)('tags').array().notNull().default([]),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
    (0, pg_core_1.index)('vocabulary_level_id_idx').on(table.levelId),
    (0, pg_core_1.index)('vocabulary_lesson_id_idx').on(table.lessonId),
    (0, pg_core_1.index)('vocabulary_german_idx').on(table.german),
]);
exports.grammarTopics = (0, pg_core_1.pgTable)('grammar_topics', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    slug: (0, pg_core_1.varchar)('slug', { length: 120 }).notNull().unique(),
    title: (0, pg_core_1.varchar)('title', { length: 200 }).notNull(),
    levelCode: (0, enums_js_1.cefrLevelEnum)('level_code').notNull().default('A1'),
    summary: (0, pg_core_1.text)('summary').notNull(),
    explanation: (0, pg_core_1.text)('explanation').notNull(),
    examples: (0, pg_core_1.jsonb)('examples').$type().notNull().default([]),
    status: (0, enums_js_1.contentStatusEnum)('status').notNull().default('published'),
    sortOrder: (0, pg_core_1.integer)('sort_order').notNull().default(0),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [(0, pg_core_1.index)('grammar_topics_level_code_idx').on(table.levelCode)]);
exports.exercises = (0, pg_core_1.pgTable)('exercises', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    lessonId: (0, pg_core_1.uuid)('lesson_id').references(() => exports.lessons.id, { onDelete: 'cascade' }),
    grammarTopicId: (0, pg_core_1.uuid)('grammar_topic_id').references(() => exports.grammarTopics.id, {
        onDelete: 'set null',
    }),
    title: (0, pg_core_1.varchar)('title', { length: 200 }).notNull(),
    type: (0, enums_js_1.exerciseTypeEnum)('type').notNull(),
    instructions: (0, pg_core_1.text)('instructions').notNull(),
    levelCode: (0, enums_js_1.cefrLevelEnum)('level_code').notNull().default('A1'),
    status: (0, enums_js_1.contentStatusEnum)('status').notNull().default('published'),
    sortOrder: (0, pg_core_1.integer)('sort_order').notNull().default(0),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
    (0, pg_core_1.index)('exercises_lesson_id_idx').on(table.lessonId),
    (0, pg_core_1.index)('exercises_type_idx').on(table.type),
]);
exports.questions = (0, pg_core_1.pgTable)('questions', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    exerciseId: (0, pg_core_1.uuid)('exercise_id')
        .notNull()
        .references(() => exports.exercises.id, { onDelete: 'cascade' }),
    prompt: (0, pg_core_1.text)('prompt').notNull(),
    options: (0, pg_core_1.jsonb)('options').$type().default([]),
    correctAnswer: (0, pg_core_1.text)('correct_answer').notNull(),
    explanation: (0, pg_core_1.text)('explanation'),
    audioText: (0, pg_core_1.text)('audio_text'),
    sortOrder: (0, pg_core_1.integer)('sort_order').notNull().default(0),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [(0, pg_core_1.index)('questions_exercise_id_idx').on(table.exerciseId)]);
exports.conversationScenarios = (0, pg_core_1.pgTable)('conversation_scenarios', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    slug: (0, pg_core_1.varchar)('slug', { length: 120 }).notNull().unique(),
    title: (0, pg_core_1.varchar)('title', { length: 200 }).notNull(),
    description: (0, pg_core_1.text)('description').notNull(),
    levelCode: (0, enums_js_1.cefrLevelEnum)('level_code').notNull().default('A1'),
    systemPromptHint: (0, pg_core_1.text)('system_prompt_hint').notNull(),
    isActive: (0, pg_core_1.boolean)('is_active').notNull().default(true),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
});
//# sourceMappingURL=content.js.map