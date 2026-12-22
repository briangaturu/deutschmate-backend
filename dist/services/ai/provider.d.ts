export interface ChatMessage {
    role: 'system' | 'user' | 'assistant';
    content: string;
}
export interface LlmProvider {
    name: string;
    complete(messages: ChatMessage[]): Promise<string>;
}
export declare function getLlmProvider(): LlmProvider;
//# sourceMappingURL=provider.d.ts.map