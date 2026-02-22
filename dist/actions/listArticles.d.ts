import { Repository } from '../services/repository.js';
import type { ListArticlesInput, ActionResponse } from '../types.js';
export declare function listArticles(input: ListArticlesInput, repo: Repository): Promise<ActionResponse>;
