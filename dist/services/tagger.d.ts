import type { LLMClient } from './llm.js';
export declare class Tagger {
    private llm;
    constructor(llm: LLMClient);
    generateTags(title: string, content: string): Promise<string[]>;
}
