import type { CefrLevel, ExperienceLevel } from '../utils/types.js';
export declare function completeOnboarding(userId: string, input: {
    experienceLevel: ExperienceLevel;
    currentLevel?: CefrLevel;
    learningGoals: string[];
    dailyGoalMinutes: number;
    takePlacementTest?: boolean;
}): Promise<{
    id: string;
    userId: string;
    experienceLevel: "advanced" | "beginner" | "intermediate";
    currentLevel: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    learningGoals: string[];
    dailyGoalMinutes: number;
    preferredUiLanguage: string;
    themePreference: string;
    notificationsEnabled: boolean;
    onboardingCompleted: boolean;
    placementTestTaken: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
export declare function updateProfile(userId: string, input: {
    fullName?: string;
    experienceLevel?: ExperienceLevel;
    currentLevel?: CefrLevel;
    learningGoals?: string[];
    dailyGoalMinutes?: number;
    preferredUiLanguage?: string;
    themePreference?: string;
    notificationsEnabled?: boolean;
}): Promise<{
    id: string;
    userId: string;
    experienceLevel: "advanced" | "beginner" | "intermediate";
    currentLevel: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    learningGoals: string[];
    dailyGoalMinutes: number;
    preferredUiLanguage: string;
    themePreference: string;
    notificationsEnabled: boolean;
    onboardingCompleted: boolean;
    placementTestTaken: boolean;
    createdAt: Date;
    updatedAt: Date;
}>;
//# sourceMappingURL=profile.service.d.ts.map