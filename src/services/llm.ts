// src/services/llm.ts
import Anthropic from '@anthropic-ai/sdk';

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

// Helper to get config value - supports both ConfigContext and plain Record
function getConfigValue(config: ConfigContext | Record<string, string> | undefined, key: string): string | undefined {
  if (!config) return undefined;
  // Check if it's a ConfigContext with get() method
  if (typeof (config as ConfigContext).get === 'function') {
    return (config as ConfigContext).get(key);
  }
  // Otherwise treat as plain object
  return (config as Record<string, string>)[key];
}

export function detectProvider(config: ConfigContext | Record<string, string> | undefined): LLMConfig | null {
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

export function createLLMClient(config: LLMConfig): LLMClient {
  if (config.provider === 'anthropic') {
    return new AnthropicClient(config.apiKey);
  }
  throw new Error(`Unsupported provider: ${config.provider}`);
}

class AnthropicClient implements LLMClient {
  private client: Anthropic;

  constructor(apiKey: string) {
    this.client = new Anthropic({ apiKey });
  }

  async complete(prompt: string, maxTokens = 4096): Promise<string> {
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
