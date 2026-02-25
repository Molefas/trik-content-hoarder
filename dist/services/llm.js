// src/services/llm.ts
import Anthropic from '@anthropic-ai/sdk';
// Helper to get config value - supports both ConfigContext and plain Record
function getConfigValue(config, key) {
    if (!config)
        return undefined;
    // Check if it's a ConfigContext with get() method
    if (typeof config.get === 'function') {
        return config.get(key);
    }
    // Otherwise treat as plain object
    return config[key];
}
export function detectProvider(config) {
    const anthropicKey = getConfigValue(config, 'ANTHROPIC_API_KEY');
    if (anthropicKey) {
        return { provider: 'anthropic', apiKey: anthropicKey };
    }
    const openaiKey = getConfigValue(config, 'OPENAI_API_KEY');
    if (openaiKey) {
        return { provider: 'openai', apiKey: openaiKey };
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
