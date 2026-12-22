"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.refreshTokens = exports.users = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
exports.users = (0, pg_core_1.pgTable)('users', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    email: (0, pg_core_1.varchar)('email', { length: 255 }).notNull().unique(),
    passwordHash: (0, pg_core_1.text)('password_hash').notNull(),
    fullName: (0, pg_core_1.varchar)('full_name', { length: 150 }).notNull(),
    emailVerified: (0, pg_core_1.boolean)('email_verified').notNull().default(false),
    emailVerificationToken: (0, pg_core_1.varchar)('email_verification_token', { length: 255 }),
    emailVerificationExpiresAt: (0, pg_core_1.timestamp)('email_verification_expires_at', {
        withTimezone: true,
    }),
    passwordResetToken: (0, pg_core_1.varchar)('password_reset_token', { length: 255 }),
    passwordResetExpiresAt: (0, pg_core_1.timestamp)('password_reset_expires_at', {
        withTimezone: true,
    }),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
    (0, pg_core_1.index)('users_email_idx').on(table.email),
    (0, pg_core_1.index)('users_email_verification_token_idx').on(table.emailVerificationToken),
    (0, pg_core_1.index)('users_password_reset_token_idx').on(table.passwordResetToken),
]);
exports.refreshTokens = (0, pg_core_1.pgTable)('refresh_tokens', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id')
        .notNull()
        .references(() => exports.users.id, { onDelete: 'cascade' }),
    tokenHash: (0, pg_core_1.text)('token_hash').notNull().unique(),
    expiresAt: (0, pg_core_1.timestamp)('expires_at', { withTimezone: true }).notNull(),
    revokedAt: (0, pg_core_1.timestamp)('revoked_at', { withTimezone: true }),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (table) => [
    (0, pg_core_1.index)('refresh_tokens_user_id_idx').on(table.userId),
    (0, pg_core_1.index)('refresh_tokens_expires_at_idx').on(table.expiresAt),
]);
//# sourceMappingURL=users.js.map