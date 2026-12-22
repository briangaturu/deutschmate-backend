import type { CefrLevel } from '../../utils/types.js';
export declare function listSessions(userId: string): Promise<{
    id: string;
    userId: string;
    scenarioId: string | null;
    title: string;
    mode: "free_chat" | "grammar_help" | "scenario" | "writing_correction";
    levelCode: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    createdAt: Date;
    updatedAt: Date;
}[]>;
export declare function createSession(userId: string, input: {
    title?: string;
    mode?: 'free_chat' | 'scenario' | 'grammar_help' | 'writing_correction';
    levelCode?: CefrLevel;
    scenarioId?: string;
}): Promise<{
    id: string;
    userId: string;
    scenarioId: string | null;
    title: string;
    mode: "free_chat" | "grammar_help" | "scenario" | "writing_correction";
    levelCode: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    createdAt: Date;
    updatedAt: Date;
    messages: {
        id: string;
        sessionId: string;
        role: string;
        content: string;
        corrections: {
            original: string;
            corrected: string;
            explanation: string;
        }[] | null;
        createdAt: Date;
    }[];
}>;
export declare function getSession(userId: string, sessionId: string): Promise<{
    id: string;
    userId: string;
    scenarioId: string | null;
    title: string;
    mode: "free_chat" | "grammar_help" | "scenario" | "writing_correction";
    levelCode: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    createdAt: Date;
    updatedAt: Date;
    messages: {
        id: string;
        sessionId: string;
        role: string;
        content: string;
        corrections: {
            original: string;
            corrected: string;
            explanation: string;
        }[] | null;
        createdAt: Date;
    }[];
}>;
export declare function sendMessage(userId: string, sessionId: string, content: string): Promise<{
    content: string;
    corrections: {
        original: string;
        corrected: string;
        explanation: string;
    }[] | null;
    createdAt: Date;
    id: string;
    role: string;
    sessionId: string;
}>;
export declare function correctWriting(userId: string, text: string, levelCode?: CefrLevel): Promise<{
    level: CefrLevel;
    correction: string;
}>;
export declare function explainGrammar(userId: string, topic: string, levelCode?: CefrLevel): Promise<{
    level: CefrLevel;
    explanation: string;
}>;
export declare function getRecommendations(userId: string): Promise<{
    level: "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
    recommendations: string[];
}>;
//# sourceMappingURL=tutor.service.d.ts.map