import { Repository } from '../services/repository.js';
import type { LLMClient } from '../services/llm.js';
import type { ActionResponse } from '../types.js';
export declare function syncFeeds(repo: Repository, llm: LLMClient): Promise<ActionResponse>;
