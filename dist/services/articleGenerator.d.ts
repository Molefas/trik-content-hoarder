import type { LLMClient } from './llm.js';
import type { Content, VoiceProfile, Article } from '../types.js';
export declare class ArticleGenerator {
    private llm;
    constructor(llm: LLMClient);
    generate(sourceContent: Content[], voiceProfile: VoiceProfile, instructions: string): Promise<Article>;
    revise(article: Article, feedback: string, voiceProfile: VoiceProfile): Promise<Article>;
    private extractTitle;
}
