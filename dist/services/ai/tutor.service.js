"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listSessions = listSessions;
exports.createSession = createSession;
exports.getSession = getSession;
exports.sendMessage = sendMessage;
exports.correctWriting = correctWriting;
exports.explainGrammar = explainGrammar;
exports.getRecommendations = getRecommendations;
const drizzle_orm_1 = require("drizzle-orm");
const index_js_1 = require("../../db/index.js");
const content_js_1 = require("../../db/schema/content.js");
const conversations_js_1 = require("../../db/schema/conversations.js");
const profiles_js_1 = require("../../db/schema/profiles.js");
const ApiError_js_1 = require("../../utils/ApiError.js");
const provider_js_1 = require("./provider.js");
function buildSystemPrompt(level, mode, scenarioHint) {
    return [
        'You are DeutschMate, a patient German teacher for adult learners.',
        `Adapt to CEFR level ${level}.`,
        'Correct mistakes without discouraging the learner.',
        'Explain why something is wrong and provide a correct example.',
        'Encourage replies in German, but explain difficult ideas in simple English when asked.',
        'Do not give the full answer immediately when guided practice is more useful.',
        `Mode: ${mode}.`,
        scenarioHint ? `Scenario guidance: ${scenarioHint}` : '',
    ]
        .filter(Boolean)
        .join(' ');
}
async function listSessions(userId) {
    return index_js_1.db
        .select()
        .from(conversations_js_1.conversationSessions)
        .where((0, drizzle_orm_1.eq)(conversations_js_1.conversationSessions.userId, userId))
        .orderBy((0, drizzle_orm_1.desc)(conversations_js_1.conversationSessions.updatedAt));
}
async function createSession(userId, input) {
    const [profile] = await index_js_1.db
        .select()
        .from(profiles_js_1.learnerProfiles)
        .where((0, drizzle_orm_1.eq)(profiles_js_1.learnerProfiles.userId, userId))
        .limit(1);
    let scenarioHint;
    let title = input.title ?? 'German practice';
    if (input.scenarioId) {
        const [scenario] = await index_js_1.db
            .select()
            .from(content_js_1.conversationScenarios)
            .where((0, drizzle_orm_1.eq)(content_js_1.conversationScenarios.id, input.scenarioId))
            .limit(1);
        if (!scenario)
            throw new ApiError_js_1.ApiError(404, 'Scenario not found');
        scenarioHint = scenario.systemPromptHint;
        title = input.title ?? scenario.title;
    }
    const levelCode = input.levelCode ?? profile?.currentLevel ?? 'A1';
    const mode = input.mode ?? (input.scenarioId ? 'scenario' : 'free_chat');
    const [session] = await index_js_1.db
        .insert(conversations_js_1.conversationSessions)
        .values({
        userId,
        scenarioId: input.scenarioId,
        title,
        mode,
        levelCode,
    })
        .returning();
    const welcome = await (0, provider_js_1.getLlmProvider)().complete([
        { role: 'system', content: buildSystemPrompt(levelCode, mode, scenarioHint) },
        {
            role: 'user',
            content: 'Please greet me briefly and start the practice session.',
        },
    ]);
    await index_js_1.db.insert(conversations_js_1.conversationMessages).values({
        sessionId: session.id,
        role: 'assistant',
        content: welcome,
    });
    return getSession(userId, session.id);
}
async function getSession(userId, sessionId) {
    const [session] = await index_js_1.db
        .select()
        .from(conversations_js_1.conversationSessions)
        .where((0, drizzle_orm_1.and)((0, drizzle_orm_1.eq)(conversations_js_1.conversationSessions.id, sessionId), (0, drizzle_orm_1.eq)(conversations_js_1.conversationSessions.userId, userId)))
        .limit(1);
    if (!session)
        throw new ApiError_js_1.ApiError(404, 'Conversation not found');
    const messages = await index_js_1.db
        .select()
        .from(conversations_js_1.conversationMessages)
        .where((0, drizzle_orm_1.eq)(conversations_js_1.conversationMessages.sessionId, sessionId))
        .orderBy((0, drizzle_orm_1.asc)(conversations_js_1.conversationMessages.createdAt));
    return { ...session, messages };
}
async function sendMessage(userId, sessionId, content) {
    const session = await getSession(userId, sessionId);
    await index_js_1.db.insert(conversations_js_1.conversationMessages).values({
        sessionId,
        role: 'user',
        content,
    });
    let scenarioHint;
    if (session.scenarioId) {
        const [scenario] = await index_js_1.db
            .select()
            .from(content_js_1.conversationScenarios)
            .where((0, drizzle_orm_1.eq)(content_js_1.conversationScenarios.id, session.scenarioId))
            .limit(1);
        scenarioHint = scenario?.systemPromptHint;
    }
    const history = [
        {
            role: 'system',
            content: buildSystemPrompt(session.levelCode, session.mode, scenarioHint),
        },
        ...session.messages.map((m) => ({
            role: m.role,
            content: m.content,
        })),
        { role: 'user', content },
    ];
    const reply = await (0, provider_js_1.getLlmProvider)().complete(history);
    const [assistantMessage] = await index_js_1.db
        .insert(conversations_js_1.conversationMessages)
        .values({
        sessionId,
        role: 'assistant',
        content: reply,
    })
        .returning();
    await index_js_1.db
        .update(conversations_js_1.conversationSessions)
        .set({ updatedAt: new Date() })
        .where((0, drizzle_orm_1.eq)(conversations_js_1.conversationSessions.id, sessionId));
    return assistantMessage;
}
async function correctWriting(userId, text, levelCode) {
    const [profile] = await index_js_1.db
        .select()
        .from(profiles_js_1.learnerProfiles)
        .where((0, drizzle_orm_1.eq)(profiles_js_1.learnerProfiles.userId, userId))
        .limit(1);
    const level = levelCode ?? profile?.currentLevel ?? 'A1';
    const content = await (0, provider_js_1.getLlmProvider)().complete([
        {
            role: 'system',
            content: buildSystemPrompt(level, 'writing_correction'),
        },
        {
            role: 'user',
            content: `Please correct this German writing and explain mistakes clearly:\n\n${text}`,
        },
    ]);
    return { level, correction: content };
}
async function explainGrammar(userId, topic, levelCode) {
    const [profile] = await index_js_1.db
        .select()
        .from(profiles_js_1.learnerProfiles)
        .where((0, drizzle_orm_1.eq)(profiles_js_1.learnerProfiles.userId, userId))
        .limit(1);
    const level = levelCode ?? profile?.currentLevel ?? 'A1';
    const content = await (0, provider_js_1.getLlmProvider)().complete([
        {
            role: 'system',
            content: buildSystemPrompt(level, 'grammar_help'),
        },
        {
            role: 'user',
            content: `Explain this German grammar topic with examples at my level: ${topic}`,
        },
    ]);
    return { level, explanation: content };
}
async function getRecommendations(userId) {
    const [profile] = await index_js_1.db
        .select()
        .from(profiles_js_1.learnerProfiles)
        .where((0, drizzle_orm_1.eq)(profiles_js_1.learnerProfiles.userId, userId))
        .limit(1);
    const level = profile?.currentLevel ?? 'A1';
    return {
        level,
        recommendations: [
            `Continue ${level} lessons in your learning path`,
            'Review due vocabulary with flashcards for 5 minutes',
            'Practice a short conversation with the AI tutor',
            level === 'A1'
                ? 'Focus on articles (der/die/das) and present tense'
                : 'Practice case usage in short writing prompts',
        ],
    };
}
//# sourceMappingURL=tutor.service.js.map