import { Repository } from '../services/repository.js';
import type { LLMClient } from '../services/llm.js';
import type { AddVoiceSampleInput, ActionResponse } from '../types.js';
export declare function addVoiceSample(input: AddVoiceSampleInput, repo: Repository, llm: LLMClient): Promise<ActionResponse>;
