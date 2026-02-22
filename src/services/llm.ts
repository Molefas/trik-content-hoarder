// src/services/llm.ts
import Anthropic from '@anthropic-ai/sdk';

export interface LLMConfig {
  provider: 'anthropic' | 'openai';
  apiKey: string;
}

export interface LLMClient {
  complete(prompt: string, maxTokens?: number): Promise<string>;
}

export function detectProvider(config: Record<string, string>): LLMConfig | null {
  if (config.ANTHROPIC_API_KEY) {
    return { provider: 'anthropic', apiKey: config.ANTHROPIC_API_KEY };
  }
  if (config.OPENAI_API_KEY) {
    return { provider: 'openai', apiKey: config.OPENAI_API_KEY };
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
