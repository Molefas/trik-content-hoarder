import { Repository } from '../services/repository.js';
import type { LLMClient } from '../services/llm.js';
import type { ActionResponse, SessionState } from '../types.js';
import { type SessionHistoryEntry } from '../prompts/followUpRouter.js';
export interface FollowUpInput {
    userMessage: string;
}
export interface FollowUpResult {
    response: ActionResponse;
    sessionUpdate?: Partial<SessionState>;
}
/**
 * The followUp action routes user messages to appropriate actions
 * based on session history and LLM analysis.
 */
export declare function followUp(input: FollowUpInput, repo: Repository, llm: LLMClient, sessionHistory: SessionHistoryEntry[], sessionState?: SessionState): Promise<FollowUpResult>;
