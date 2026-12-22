export declare function registerUser(input: {
    fullName: string;
    email: string;
    password: string;
}): Promise<{
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        fullName: string;
        emailVerified: boolean;
    };
    emailVerificationToken: string | undefined;
}>;
export declare function loginUser(input: {
    email: string;
    password: string;
}): Promise<{
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        fullName: string;
        emailVerified: boolean;
    };
}>;
export declare function logoutUser(refreshToken?: string): Promise<void>;
export declare function refreshSession(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        fullName: string;
        emailVerified: boolean;
    };
}>;
export declare function verifyEmail(token: string): Promise<{
    verified: boolean;
}>;
export declare function forgotPassword(email: string): Promise<{
    sent: boolean;
    resetToken?: undefined;
} | {
    sent: boolean;
    resetToken: string | undefined;
}>;
export declare function resetPassword(input: {
    token: string;
    password: string;
}): Promise<{
    reset: boolean;
}>;
export declare function changePassword(userId: string, input: {
    currentPassword: string;
    newPassword: string;
}): Promise<{
    changed: boolean;
}>;
export declare function getMe(userId: string): Promise<{
    id: string;
    email: string;
    fullName: string;
    emailVerified: boolean;
    profile: {
        experienceLevel: "advanced" | "beginner" | "intermediate";
        currentLevel: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
        learningGoals: string[];
        dailyGoalMinutes: number;
        preferredUiLanguage: string;
        themePreference: string;
        notificationsEnabled: boolean;
        onboardingCompleted: boolean;
        placementTestTaken: boolean;
    } | null;
}>;
//# sourceMappingURL=auth.service.d.ts.map