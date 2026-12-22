export declare function listLevels(): Promise<{
    id: string;
    code: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    name: string;
    description: string;
    sortOrder: number;
    createdAt: Date;
}[]>;
export declare function getLearningPaths(userId?: string): Promise<{
    id: string;
    code: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    name: string;
    description: string;
    sortOrder: number;
    createdAt: Date;
    unlocked: boolean;
    progress: {
        completedLessons: number;
        totalPublishedLessons: number;
    };
    courses: {
        id: string;
        levelId: string;
        slug: string;
        title: string;
        description: string;
        status: "archived" | "draft" | "planned" | "published";
        sortOrder: number;
        estimatedMinutes: number;
        createdAt: Date;
        updatedAt: Date;
        modules: {
            id: string;
            courseId: string;
            slug: string;
            title: string;
            description: string;
            status: "archived" | "draft" | "planned" | "published";
            sortOrder: number;
            createdAt: Date;
            updatedAt: Date;
            lessons: {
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
                completed: boolean;
            }[];
        }[];
    }[];
    nextUnlockHint: string | null;
}[]>;
export declare function getLessonById(lessonId: string): Promise<{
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
    content: {
        id: string;
        lessonId: string;
        explanation: string;
        grammarNotes: string | null;
        examples: {
            de: string;
            en: string;
        }[];
        audioText: string | null;
        createdAt: Date;
        updatedAt: Date;
    };
    vocabulary: {
        id: string;
        levelId: string | null;
        lessonId: string | null;
        german: string;
        english: string;
        gender: "das" | "der" | "die" | "none";
        plural: string | null;
        exampleDe: string | null;
        exampleEn: string | null;
        audioText: string | null;
        tags: string[];
        createdAt: Date;
    }[];
    exercises: {
        id: string;
        lessonId: string | null;
        grammarTopicId: string | null;
        title: string;
        type: "fill_blank" | "listening" | "multiple_choice" | "reading" | "sentence_construction" | "translation" | "writing";
        instructions: string;
        levelCode: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
        status: "archived" | "draft" | "planned" | "published";
        sortOrder: number;
        createdAt: Date;
        questions: {
            id: string;
            exerciseId: string;
            prompt: string;
            options: string[] | null;
            correctAnswer: string;
            explanation: string | null;
            audioText: string | null;
            sortOrder: number;
            createdAt: Date;
        }[];
    }[];
    navigation: {
        previous: {
            id: string;
            title: string;
            slug: string;
        } | null;
        next: {
            id: string;
            title: string;
            slug: string;
        } | null;
    };
}>;
export declare function listVocabulary(filters: {
    levelCode?: string;
    lessonId?: string;
}): Promise<{
    id: string;
    levelId: string | null;
    lessonId: string | null;
    german: string;
    english: string;
    gender: "das" | "der" | "die" | "none";
    plural: string | null;
    exampleDe: string | null;
    exampleEn: string | null;
    audioText: string | null;
    tags: string[];
    createdAt: Date;
}[]>;
export declare function listGrammarTopics(levelCode?: string): Promise<{
    id: string;
    slug: string;
    title: string;
    levelCode: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    summary: string;
    explanation: string;
    examples: {
        de: string;
        en: string;
    }[];
    status: "archived" | "draft" | "planned" | "published";
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
}[]>;
export declare function getGrammarTopic(slug: string): Promise<{
    id: string;
    slug: string;
    title: string;
    levelCode: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    summary: string;
    explanation: string;
    examples: {
        de: string;
        en: string;
    }[];
    status: "archived" | "draft" | "planned" | "published";
    sortOrder: number;
    createdAt: Date;
    updatedAt: Date;
}>;
export declare function listPracticeExercises(filters: {
    type?: string;
    levelCode?: string;
}): Promise<{
    id: string;
    lessonId: string | null;
    grammarTopicId: string | null;
    title: string;
    type: "fill_blank" | "listening" | "multiple_choice" | "reading" | "sentence_construction" | "translation" | "writing";
    instructions: string;
    levelCode: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    status: "archived" | "draft" | "planned" | "published";
    sortOrder: number;
    createdAt: Date;
    questions: {
        id: string;
        exerciseId: string;
        prompt: string;
        options: string[] | null;
        explanation: string | null;
        audioText: string | null;
        sortOrder: number;
        createdAt: Date;
    }[];
}[]>;
export declare function getExerciseForQuiz(exerciseId: string): Promise<{
    id: string;
    lessonId: string | null;
    grammarTopicId: string | null;
    title: string;
    type: "fill_blank" | "listening" | "multiple_choice" | "reading" | "sentence_construction" | "translation" | "writing";
    instructions: string;
    levelCode: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    status: "archived" | "draft" | "planned" | "published";
    sortOrder: number;
    createdAt: Date;
    questions: {
        id: string;
        exerciseId: string;
        prompt: string;
        options: string[] | null;
        audioText: string | null;
        sortOrder: number;
        createdAt: Date;
    }[];
}>;
export declare function listScenarios(): Promise<{
    id: string;
    slug: string;
    title: string;
    description: string;
    levelCode: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    systemPromptHint: string;
    isActive: boolean;
    createdAt: Date;
}[]>;
//# sourceMappingURL=content.service.d.ts.map