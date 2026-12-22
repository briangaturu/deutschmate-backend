"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateProfileSchema = exports.onboardingSchema = void 0;
const zod_1 = require("zod");
exports.onboardingSchema = zod_1.z.object({
    experienceLevel: zod_1.z.enum(['beginner', 'intermediate', 'advanced']),
    currentLevel: zod_1.z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
    learningGoals: zod_1.z.array(zod_1.z.string().min(1).max(100)).max(10).default([]),
    dailyGoalMinutes: zod_1.z.number().int().min(5).max(180).default(15),
    takePlacementTest: zod_1.z.boolean().optional().default(false),
});
exports.updateProfileSchema = zod_1.z.object({
    fullName: zod_1.z.string().trim().min(2).max(150).optional(),
    experienceLevel: zod_1.z.enum(['beginner', 'intermediate', 'advanced']).optional(),
    currentLevel: zod_1.z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
    learningGoals: zod_1.z.array(zod_1.z.string().min(1).max(100)).max(10).optional(),
    dailyGoalMinutes: zod_1.z.number().int().min(5).max(180).optional(),
    preferredUiLanguage: zod_1.z.enum(['en', 'de']).optional(),
    themePreference: zod_1.z.enum(['light', 'dark', 'system']).optional(),
    notificationsEnabled: zod_1.z.boolean().optional(),
});
//# sourceMappingURL=profile.validators.js.map