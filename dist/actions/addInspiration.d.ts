import { Repository } from '../services/repository.js';
import type { LLMClient } from '../services/llm.js';
import type { AddInspirationInput, ActionResponse } from '../types.js';
export declare function addInspiration(input: AddInspirationInput, repo: Repository, llm: LLMClient): Promise<ActionResponse>;
