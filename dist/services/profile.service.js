"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.completeOnboarding = completeOnboarding;
exports.updateProfile = updateProfile;
const drizzle_orm_1 = require("drizzle-orm");
const index_js_1 = require("../db/index.js");
const profiles_js_1 = require("../db/schema/profiles.js");
const users_js_1 = require("../db/schema/users.js");
const ApiError_js_1 = require("../utils/ApiError.js");
const experienceToLevel = {
    beginner: 'A1',
    intermediate: 'B1',
    advanced: 'C1',
};
async function completeOnboarding(userId, input) {
    const currentLevel = input.currentLevel ?? experienceToLevel[input.experienceLevel];
    const [profile] = await index_js_1.db
        .update(profiles_js_1.learnerProfiles)
        .set({
        experienceLevel: input.experienceLevel,
        currentLevel,
        learningGoals: input.learningGoals,
        dailyGoalMinutes: input.dailyGoalMinutes,
        onboardingCompleted: true,
        placementTestTaken: Boolean(input.takePlacementTest),
        updatedAt: new Date(),
    })
        .where((0, drizzle_orm_1.eq)(profiles_js_1.learnerProfiles.userId, userId))
        .returning();
    if (!profile) {
        throw new ApiError_js_1.ApiError(404, 'Learner profile not found');
    }
    return profile;
}
async function updateProfile(userId, input) {
    if (input.fullName) {
        await index_js_1.db
            .update(users_js_1.users)
            .set({ fullName: input.fullName, updatedAt: new Date() })
            .where((0, drizzle_orm_1.eq)(users_js_1.users.id, userId));
    }
    const [profile] = await index_js_1.db
        .update(profiles_js_1.learnerProfiles)
        .set({
        ...(input.experienceLevel ? { experienceLevel: input.experienceLevel } : {}),
        ...(input.currentLevel ? { currentLevel: input.currentLevel } : {}),
        ...(input.learningGoals ? { learningGoals: input.learningGoals } : {}),
        ...(input.dailyGoalMinutes !== undefined
            ? { dailyGoalMinutes: input.dailyGoalMinutes }
            : {}),
        ...(input.preferredUiLanguage
            ? { preferredUiLanguage: input.preferredUiLanguage }
            : {}),
        ...(input.themePreference ? { themePreference: input.themePreference } : {}),
        ...(input.notificationsEnabled !== undefined
            ? { notificationsEnabled: input.notificationsEnabled }
            : {}),
        updatedAt: new Date(),
    })
        .where((0, drizzle_orm_1.eq)(profiles_js_1.learnerProfiles.userId, userId))
        .returning();
    if (!profile) {
        throw new ApiError_js_1.ApiError(404, 'Learner profile not found');
    }
    return profile;
}
//# sourceMappingURL=profile.service.js.map