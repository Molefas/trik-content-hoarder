import { Repository } from '../services/repository.js';
import type { LLMClient } from '../services/llm.js';
import type { CreateInput, ActionResponse, SessionState } from '../types.js';
export interface CreateResult {
    response: ActionResponse;
    sessionUpdate?: Partial<SessionState>;
}
export declare function create(input: CreateInput, repo: Repository, llm: LLMClient, session?: SessionState): Promise<CreateResult>;
