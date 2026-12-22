import { pgEnum } from 'drizzle-orm/pg-core';

export const cefrLevelEnum = pgEnum('cefr_level', ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);

export const contentStatusEnum = pgEnum('content_status', [
  'draft',
  'planned',
  'published',
  'archived',
]);

export const experienceLevelEnum = pgEnum('experience_level', [
  'beginner',
  'intermediate',
  'advanced',
]);

export const nounGenderEnum = pgEnum('noun_gender', ['der', 'die', 'das', 'none']);

export const exerciseTypeEnum = pgEnum('exercise_type', [
  'multiple_choice',
  'fill_blank',
  'sentence_construction',
  'translation',
  'listening',
  'reading',
  'writing',
]);

export const vocabularyStatusEnum = pgEnum('vocabulary_status', [
  'new',
  'learning',
  'review',
  'mastered',
]);

export const conversationModeEnum = pgEnum('conversation_mode', [
  'free_chat',
  'scenario',
  'grammar_help',
  'writing_correction',
]);
