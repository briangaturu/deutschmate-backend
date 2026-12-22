import { env } from '../../config/env.js';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LlmProvider {
  name: string;
  complete(messages: ChatMessage[]): Promise<string>;
}

class OpenAiCompatibleProvider implements LlmProvider {
  name = env.AI_PROVIDER;

  async complete(messages: ChatMessage[]): Promise<string> {
    if (!env.AI_API_KEY) {
      return localTutorFallback(messages);
    }

    const response = await fetch(`${env.AI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.AI_API_KEY}`,
      },
      body: JSON.stringify({
        model: env.AI_MODEL,
        messages,
        temperature: 0.4,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('AI provider error:', text);
      return localTutorFallback(messages);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return data.choices?.[0]?.message?.content?.trim() || localTutorFallback(messages);
  }
}

function localTutorFallback(messages: ChatMessage[]): string {
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
  const lower = lastUser.toLowerCase();

  if (/gekauft gestern|gestern .+ gekauft/.test(lower) || /ich habe .+ gestern/.test(lower)) {
    return [
      'Good try! A more natural word order is:',
      '',
      '**Correct sentence:** Ich habe gestern ein Auto gekauft.',
      '',
      '**Explanation:** In a German main clause, the conjugated verb usually takes position 2. In Perfekt, the past participle goes to the end.',
      '',
      'Try writing one more Perfekt sentence about something you did yesterday.',
    ].join('\n');
  }

  if (lower.includes('explain') || lower.includes('what is') || lower.includes('grammar')) {
    return [
      'I can help with that.',
      '',
      'In German, articles show gender and case: **der** (masculine), **die** (feminine), **das** (neuter).',
      'The article often changes in Accusative and Dative.',
      '',
      'Tell me the exact sentence or topic you want explained, and I will adapt it to your level.',
    ].join('\n');
  }

  return [
    'Danke für deine Nachricht! / Thanks for your message!',
    '',
    'I am your DeutschMate tutor. Please write in German when you can — I will correct gently and explain why.',
    '',
    lastUser
      ? `You wrote: “${lastUser}”. Try expanding that into a full sentence with a subject and verb.`
      : 'Say hello in German to begin, for example: “Hallo! Ich heiße …”',
    '',
    '_Note: AI_API_KEY is not configured, so a built-in tutor fallback is active._',
  ].join('\n');
}

export function getLlmProvider(): LlmProvider {
  return new OpenAiCompatibleProvider();
}
