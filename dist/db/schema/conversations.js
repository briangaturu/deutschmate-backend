"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.conversationMessages = exports.conversationSessions = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const enums_js_1 = require("./enums.js");
const content_js_1 = require("./content.js");
const users_js_1 = require("./users.js");
exports.conversationSessions = (0, pg_core_1.pgTable)('conversation_sessions', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id')
        .notNull()
        .references(() => users_js_1.users.id, { onDelete: 'cascade' }),
    scenarioId: (0, pg_core_1.uuid)('scenario_id').references(() => content_js_1.conversationScenarios.id, {
        onDelete: 'set null',
    }),
    title: (0, pg_core_1.varchar)('title', { length: 200 }).notNull().default('German practice'),
    mode: (0, enums_js_1.conversationModeEnum)('mode').notNull().default('free_chat'),
    levelCode: (0, enums_js_1.cefrLevelEnum)('level_code').notNull().default('A1'),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [(0, pg_core_1.index)('conversation_sessions_user_id_idx').on(table.userId)]);
exports.conversationMessages = (0, pg_core_1.pgTable)('conversation_messages', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    sessionId: (0, pg_core_1.uuid)('session_id')
        .notNull()
        .references(() => exports.conversationSessions.id, { onDelete: 'cascade' }),
    role: (0, pg_core_1.varchar)('role', { length: 20 }).notNull(),
    content: (0, pg_core_1.text)('content').notNull(),
    corrections: (0, pg_core_1.jsonb)('corrections')
        .$type()
        .default([]),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [(0, pg_core_1.index)('conversation_messages_session_id_idx').on(table.sessionId)]);
//# sourceMappingURL=conversations.js.map