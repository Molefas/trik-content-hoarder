// src/services/tagger.ts
import type { LLMClient } from './llm.js';

export class Tagger {
  constructor(private llm: LLMClient) {}

  async generateTags(title: string, content: string): Promise<string[]> {
    const preview = content.slice(0, 1000);

    const prompt = `Given this article:
Title: ${title}
Content: ${preview}...

Generate 3-5 descriptive tags as a JSON array.
Tags should be lowercase, single words or short phrases (max 2 words).
Focus on topics, themes, and key concepts.

Reply with ONLY the JSON array, no other text. Example: ["ai", "machine learning", "ethics"]`;

    try {
      const response = await this.llm.complete(prompt, 200);
      const tags = JSON.parse(response.trim());

      if (Array.isArray(tags)) {
        return tags
          .filter((t): t is string => typeof t === 'string')
          .map(t => t.toLowerCase().trim())
          .slice(0, 5);
      }
    } catch (error) {
      console.error('[Tagger] Error generating tags:', error);
    }

    return [];
  }
}
