import { z } from 'zod';
export declare const onboardingSchema: z.ZodObject<{
    experienceLevel: z.ZodEnum<{
        advanced: "advanced";
        beginner: "beginner";
        intermediate: "intermediate";
    }>;
    currentLevel: z.ZodOptional<z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>>;
    learningGoals: z.ZodDefault<z.ZodArray<z.ZodString>>;
    dailyGoalMinutes: z.ZodDefault<z.ZodNumber>;
    takePlacementTest: z.ZodDefault<z.ZodOptional<z.ZodBoolean>>;
}, z.core.$strip>;
export declare const updateProfileSchema: z.ZodObject<{
    fullName: z.ZodOptional<z.ZodString>;
    experienceLevel: z.ZodOptional<z.ZodEnum<{
        advanced: "advanced";
        beginner: "beginner";
        intermediate: "intermediate";
    }>>;
    currentLevel: z.ZodOptional<z.ZodEnum<{
        A1: "A1";
        A2: "A2";
        B1: "B1";
        B2: "B2";
        C1: "C1";
        C2: "C2";
    }>>;
    learningGoals: z.ZodOptional<z.ZodArray<z.ZodString>>;
    dailyGoalMinutes: z.ZodOptional<z.ZodNumber>;
    preferredUiLanguage: z.ZodOptional<z.ZodEnum<{
        de: "de";
        en: "en";
    }>>;
    themePreference: z.ZodOptional<z.ZodEnum<{
        dark: "dark";
        light: "light";
        system: "system";
    }>>;
    notificationsEnabled: z.ZodOptional<z.ZodBoolean>;
}, z.core.$strip>;
//# sourceMappingURL=profile.validators.d.ts.map