export declare function recordActivity(userId: string, activityType: string, title: string, metadata?: Record<string, unknown>, minutes?: number): Promise<void>;
export declare function completeLesson(userId: string, lessonId: string, input: {
    scorePercent?: number;
    timeSpentSeconds?: number;
}): Promise<{
    completed: boolean;
    lessonId: string;
}>;
export declare function submitQuiz(userId: string, exerciseId: string, answers: Array<{
    questionId: string;
    answer: string;
}>): Promise<{
    attemptId: string;
    score: number;
    maxScore: number;
    percent: number;
    results: {
        questionId: string;
        answer: string;
        correct: boolean;
        correctAnswer: string;
        explanation: string | null;
    }[];
}>;
export declare function reviewVocabulary(userId: string, vocabularyId: string, remembered: boolean): Promise<{
    vocabularyId: string;
    status: "learning" | "mastered" | "review";
    nextReviewAt: Date;
}>;
export declare function getDashboard(userId: string): Promise<{
    profile: {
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
    };
    streak: {
        id: string;
        userId: string;
        currentStreak: number;
        longestStreak: number;
        lastActivityDate: string | null;
        updatedAt: Date;
    };
    dailyGoal: {
        id: string;
        userId: string;
        goalDate: string;
        targetMinutes: number;
        minutesCompleted: number;
        lessonsCompleted: number;
        createdAt: Date;
        updatedAt: Date;
    };
    stats: {
        lessonsCompleted: number;
        vocabularyLearned: number;
    };
    recommendedLessons: {
        id: string;
        moduleId: string;
        slug: string;
        title: string;
        summary: string;
        status: "archived" | "draft" | "planned" | "published";
        sortOrder: number;
        estimatedMinutes: number;
        createdAt: Date;
        updatedAt: Date;
    }[];
    recentActivity: {
        id: string;
        userId: string;
        activityType: string;
        title: string;
        metadata: Record<string, unknown> | null;
        createdAt: Date;
    }[];
    vocabularyDue: {
        id: string;
        german: string;
        english: string;
        gender: "das" | "der" | "die" | "none";
        nextReviewAt: Date | null;
    }[];
}>;
export declare function getAnalytics(userId: string): Promise<{
    lessonsCompleted: number;
    vocabularyLearned: number;
    streak: {
        id: string;
        userId: string;
        currentStreak: number;
        longestStreak: number;
        lastActivityDate: string | null;
        updatedAt: Date;
    };
    averageQuizScore: number;
    recentQuizzes: {
        id: string;
        userId: string;
        exerciseId: string;
        score: number;
        maxScore: number;
        answers: {
            questionId: string;
            answer: string;
            correct: boolean;
        }[];
        completedAt: Date;
        createdAt: Date;
    }[];
    strengths: string[];
    weaknesses: string[];
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    timeSpentEstimateMinutes: number;
}>;
//# sourceMappingURL=progress.service.d.ts.map