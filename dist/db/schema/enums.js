"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.conversationModeEnum = exports.vocabularyStatusEnum = exports.exerciseTypeEnum = exports.nounGenderEnum = exports.experienceLevelEnum = exports.contentStatusEnum = exports.cefrLevelEnum = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
exports.cefrLevelEnum = (0, pg_core_1.pgEnum)('cefr_level', ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
exports.contentStatusEnum = (0, pg_core_1.pgEnum)('content_status', [
    'draft',
    'planned',
    'published',
    'archived',
]);
exports.experienceLevelEnum = (0, pg_core_1.pgEnum)('experience_level', [
    'beginner',
    'intermediate',
    'advanced',
]);
exports.nounGenderEnum = (0, pg_core_1.pgEnum)('noun_gender', ['der', 'die', 'das', 'none']);
exports.exerciseTypeEnum = (0, pg_core_1.pgEnum)('exercise_type', [
    'multiple_choice',
    'fill_blank',
    'sentence_construction',
    'translation',
    'listening',
    'reading',
    'writing',
]);
exports.vocabularyStatusEnum = (0, pg_core_1.pgEnum)('vocabulary_status', [
    'new',
    'learning',
    'review',
    'mastered',
]);
exports.conversationModeEnum = (0, pg_core_1.pgEnum)('conversation_mode', [
    'free_chat',
    'scenario',
    'grammar_help',
    'writing_correction',
]);
//# sourceMappingURL=enums.js.map