export interface LLMConfig {
    provider: 'anthropic' | 'openai';
    apiKey: string;
}
export interface LLMClient {
    complete(prompt: string, maxTokens?: number): Promise<string>;
}
export declare function detectProvider(config: Record<string, string>): LLMConfig | null;
export declare function createLLMClient(config: LLMConfig): LLMClient;
