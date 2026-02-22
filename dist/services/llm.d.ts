export interface LLMConfig {
    provider: 'anthropic' | 'openai';
    apiKey: string;
}
export interface LLMClient {
    complete(prompt: string, maxTokens?: number): Promise<string>;
}
export interface ConfigContext {
    get(key: string): string | undefined;
}
export declare function detectProvider(config: ConfigContext | Record<string, string> | undefined): LLMConfig | null;
export declare function createLLMClient(config: LLMConfig): LLMClient;
