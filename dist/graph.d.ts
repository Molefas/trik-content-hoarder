import { type ConfigContext } from './services/llm.js';
import type { ActionResponse } from './types.js';
interface InvokeInput {
    action: string;
    input: Record<string, unknown>;
    session?: {
        history: Array<{
            action: string;
            agentData?: Record<string, unknown>;
            userContent?: Record<string, unknown>;
        }>;
    };
    storage: {
        get: (key: string) => Promise<string | null>;
        set: (key: string, value: string) => Promise<void>;
    };
    config?: ConfigContext | Record<string, string>;
}
declare function invoke(ctx: InvokeInput): Promise<ActionResponse>;
declare const _default: {
    invoke: typeof invoke;
};
export default _default;
