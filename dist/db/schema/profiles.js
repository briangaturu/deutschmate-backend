"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.learnerProfiles = void 0;
const pg_core_1 = require("drizzle-orm/pg-core");
const enums_js_1 = require("./enums.js");
const users_js_1 = require("./users.js");
exports.learnerProfiles = (0, pg_core_1.pgTable)('learner_profiles', {
    id: (0, pg_core_1.uuid)('id').defaultRandom().primaryKey(),
    userId: (0, pg_core_1.uuid)('user_id')
        .notNull()
        .unique()
        .references(() => users_js_1.users.id, { onDelete: 'cascade' }),
    experienceLevel: (0, enums_js_1.experienceLevelEnum)('experience_level').notNull().default('beginner'),
    currentLevel: (0, enums_js_1.cefrLevelEnum)('current_level').notNull().default('A1'),
    learningGoals: (0, pg_core_1.text)('learning_goals').array().notNull().default([]),
    dailyGoalMinutes: (0, pg_core_1.integer)('daily_goal_minutes').notNull().default(15),
    preferredUiLanguage: (0, pg_core_1.varchar)('preferred_ui_language', { length: 10 }).notNull().default('en'),
    themePreference: (0, pg_core_1.varchar)('theme_preference', { length: 20 }).notNull().default('system'),
    notificationsEnabled: (0, pg_core_1.boolean)('notifications_enabled').notNull().default(true),
    onboardingCompleted: (0, pg_core_1.boolean)('onboarding_completed').notNull().default(false),
    placementTestTaken: (0, pg_core_1.boolean)('placement_test_taken').notNull().default(false),
    createdAt: (0, pg_core_1.timestamp)('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: (0, pg_core_1.timestamp)('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
//# sourceMappingURL=profiles.js.map