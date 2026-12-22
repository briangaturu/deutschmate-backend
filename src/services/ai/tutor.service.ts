import { and, asc, desc, eq } from 'drizzle-orm';
import { db } from '../../db/index.js';
import { conversationScenarios } from '../../db/schema/content.js';
import {
  conversationMessages,
  conversationSessions,
} from '../../db/schema/conversations.js';
import { learnerProfiles } from '../../db/schema/profiles.js';
import { ApiError } from '../../utils/ApiError.js';
import type { CefrLevel } from '../../utils/types.js';
import { getLlmProvider, type ChatMessage } from './provider.js';

function buildSystemPrompt(level: CefrLevel, mode: string, scenarioHint?: string) {
  return [
    'You are DeutschMate, a patient German teacher for adult learners.',
    `Adapt to CEFR level ${level}.`,
    `Match German vocabulary and sentence complexity to ${level}.`,
    'Correct mistakes without discouraging the learner.',
    'Explain why something is wrong and provide a correct example.',
    'When correcting a sentence, clearly label the corrected sentence, mistake type, and a one-line rule.',
    'Encourage replies in German, but explain difficult ideas in simple English when asked.',
    'Do not give the full answer immediately when guided practice is more useful.',
    `Mode: ${mode}.`,
    scenarioHint ? `Scenario guidance: ${scenarioHint}` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

export async function listSessions(userId: string) {
  return db
    .select()
    .from(conversationSessions)
    .where(eq(conversationSessions.userId, userId))
    .orderBy(desc(conversationSessions.updatedAt));
}

export async function createSession(
  userId: string,
  input: {
    title?: string;
    mode?: 'free_chat' | 'scenario' | 'grammar_help' | 'writing_correction';
    levelCode?: CefrLevel;
    scenarioId?: string;
  },
) {
  const [profile] = await db
    .select()
    .from(learnerProfiles)
    .where(eq(learnerProfiles.userId, userId))
    .limit(1);

  let scenarioHint: string | undefined;
  let title = input.title ?? 'German practice';

  if (input.scenarioId) {
    const [scenario] = await db
      .select()
      .from(conversationScenarios)
      .where(eq(conversationScenarios.id, input.scenarioId))
      .limit(1);
    if (!scenario) throw new ApiError(404, 'Scenario not found');
    scenarioHint = scenario.systemPromptHint;
    title = input.title ?? scenario.title;
  }

  const levelCode = input.levelCode ?? profile?.currentLevel ?? 'A1';
  const mode = input.mode ?? (input.scenarioId ? 'scenario' : 'free_chat');

  const [session] = await db
    .insert(conversationSessions)
    .values({
      userId,
      scenarioId: input.scenarioId,
      title,
      mode,
      levelCode,
    })
    .returning();

  const welcome = await getLlmProvider().complete([
    { role: 'system', content: buildSystemPrompt(levelCode, mode, scenarioHint) },
    {
      role: 'user',
      content: 'Please greet me briefly and start the practice session.',
    },
  ]);

  await db.insert(conversationMessages).values({
    sessionId: session.id,
    role: 'assistant',
    content: welcome,
  });

  return getSession(userId, session.id);
}

export async function getSession(userId: string, sessionId: string) {
  const [session] = await db
    .select()
    .from(conversationSessions)
    .where(and(eq(conversationSessions.id, sessionId), eq(conversationSessions.userId, userId)))
    .limit(1);
  if (!session) throw new ApiError(404, 'Conversation not found');

  const messages = await db
    .select()
    .from(conversationMessages)
    .where(eq(conversationMessages.sessionId, sessionId))
    .orderBy(asc(conversationMessages.createdAt));

  return { ...session, messages };
}

export async function sendMessage(userId: string, sessionId: string, content: string) {
  const session = await getSession(userId, sessionId);

  await db.insert(conversationMessages).values({
    sessionId,
    role: 'user',
    content,
  });

  let scenarioHint: string | undefined;
  if (session.scenarioId) {
    const [scenario] = await db
      .select()
      .from(conversationScenarios)
      .where(eq(conversationScenarios.id, session.scenarioId))
      .limit(1);
    scenarioHint = scenario?.systemPromptHint;
  }

  const history: ChatMessage[] = [
    {
      role: 'system',
      content: buildSystemPrompt(session.levelCode, session.mode, scenarioHint),
    },
    ...session.messages.map((m) => ({
      role: m.role as 'user' | 'assistant' | 'system',
      content: m.content,
    })),
    { role: 'user', content },
  ];

  const reply = await getLlmProvider().complete(history);

  const [assistantMessage] = await db
    .insert(conversationMessages)
    .values({
      sessionId,
      role: 'assistant',
      content: reply,
    })
    .returning();

  await db
    .update(conversationSessions)
    .set({ updatedAt: new Date() })
    .where(eq(conversationSessions.id, sessionId));

  return assistantMessage;
}

export async function correctWriting(userId: string, text: string, levelCode?: CefrLevel) {
  const [profile] = await db
    .select()
    .from(learnerProfiles)
    .where(eq(learnerProfiles.userId, userId))
    .limit(1);
  const level = levelCode ?? profile?.currentLevel ?? 'A1';

  const content = await getLlmProvider().complete([
    {
      role: 'system',
      content: buildSystemPrompt(level, 'writing_correction'),
    },
    {
      role: 'user',
      content: `Correct this German writing. For each issue, return these labeled fields: Corrected sentence, Mistake type, and One-line rule. Keep the explanation concise and appropriate for CEFR ${level}.\n\n${text}`,
    },
  ]);

  return { level, correction: content };
}

export async function explainGrammar(userId: string, topic: string, levelCode?: CefrLevel) {
  const [profile] = await db
    .select()
    .from(learnerProfiles)
    .where(eq(learnerProfiles.userId, userId))
    .limit(1);
  const level = levelCode ?? profile?.currentLevel ?? 'A1';

  const content = await getLlmProvider().complete([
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

export async function getRecommendations(userId: string) {
  const [profile] = await db
    .select()
    .from(learnerProfiles)
    .where(eq(learnerProfiles.userId, userId))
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
