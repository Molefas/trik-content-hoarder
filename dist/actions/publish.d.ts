import { Repository } from '../services/repository.js';
import type { LLMClient } from '../services/llm.js';
import type { PublishInput, ActionResponse, SessionState } from '../types.js';
export declare function publish(input: PublishInput, repo: Repository, llm: LLMClient, session?: SessionState): Promise<ActionResponse>;
