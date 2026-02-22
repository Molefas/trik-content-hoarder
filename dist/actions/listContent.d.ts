import { Repository } from '../services/repository.js';
import type { ListContentInput, ActionResponse } from '../types.js';
export declare function listContent(input: ListContentInput, repo: Repository): Promise<ActionResponse>;
