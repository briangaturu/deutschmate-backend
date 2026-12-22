import { index, jsonb, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';
import { conversationModeEnum, cefrLevelEnum } from './enums.js';
import { conversationScenarios } from './content.js';
import { users } from './users.js';

export const conversationSessions = pgTable(
  'conversation_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    scenarioId: uuid('scenario_id').references(() => conversationScenarios.id, {
      onDelete: 'set null',
    }),
    title: varchar('title', { length: 200 }).notNull().default('German practice'),
    mode: conversationModeEnum('mode').notNull().default('free_chat'),
    levelCode: cefrLevelEnum('level_code').notNull().default('A1'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('conversation_sessions_user_id_idx').on(table.userId)],
);

export const conversationMessages = pgTable(
  'conversation_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => conversationSessions.id, { onDelete: 'cascade' }),
    role: varchar('role', { length: 20 }).notNull(),
    content: text('content').notNull(),
    corrections: jsonb('corrections')
      .$type<Array<{ original: string; corrected: string; explanation: string }>>()
      .default([]),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('conversation_messages_session_id_idx').on(table.sessionId)],
);
