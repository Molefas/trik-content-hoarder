import { Repository } from '../services/repository.js';
import type { LLMClient } from '../services/llm.js';
import type { ReviseInput, ActionResponse, SessionState } from '../types.js';
export interface ReviseResult {
    response: ActionResponse;
    sessionUpdate?: Partial<SessionState>;
}
export declare function revise(input: ReviseInput, repo: Repository, llm: LLMClient, session?: SessionState): Promise<ReviseResult>;
