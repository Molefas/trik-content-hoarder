import { Repository } from '../services/repository.js';
import type { SearchInput, ActionResponse, SessionState } from '../types.js';
export interface SearchResult {
    response: ActionResponse;
    sessionUpdate?: Partial<SessionState>;
}
export declare function search(input: SearchInput, repo: Repository): Promise<SearchResult>;
