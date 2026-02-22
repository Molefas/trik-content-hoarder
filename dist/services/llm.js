// src/services/llm.ts
import Anthropic from '@anthropic-ai/sdk';
export function detectProvider(config) {
    if (config.ANTHROPIC_API_KEY) {
        return { provider: 'anthropic', apiKey: config.ANTHROPIC_API_KEY };
    }
    if (config.OPENAI_API_KEY) {
        return { provider: 'openai', apiKey: config.OPENAI_API_KEY };
    }
    return null;
}
export function createLLMClient(config) {
    if (config.provider === 'anthropic') {
        return new AnthropicClient(config.apiKey);
    }
    throw new Error(`Unsupported provider: ${config.provider}`);
}
class AnthropicClient {
    client;
    constructor(apiKey) {
        this.client = new Anthropic({ apiKey });
    }
    async complete(prompt, maxTokens = 4096) {
        const response = await this.client.messages.create({
            model: 'claude-sonnet-4-20250514',
            max_tokens: maxTokens,
            messages: [{ role: 'user', content: prompt }],
        });
        const block = response.content[0];
        if (block.type === 'text') {
            return block.text;
        }
        return '';
    }
}
