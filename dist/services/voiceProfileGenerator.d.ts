import type { LLMClient } from './llm.js';
import type { Content, VoiceProfile } from '../types.js';
export declare class VoiceProfileGenerator {
    private llm;
    constructor(llm: LLMClient);
    generate(samples: Content[]): Promise<VoiceProfile>;
}
