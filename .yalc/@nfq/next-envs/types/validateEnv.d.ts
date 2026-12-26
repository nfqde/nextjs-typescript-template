import type { EnvDeclaration } from './types';
/**
 * Validates the environment against the declaration once when the server starts, before the first request is handled.
 * Call it from `register()` in `instrumentation.ts`; the check runs only in the Node.js runtime, where the whole environment is readable.
 * Every missing or wrong variable is collected first and thrown together in one `AggregateError`, so a broken configuration fails at start and not at first use.
 *
 * @param  declaration The project's declaration.
 * @throws {AggregateError} If at least one declared variable is missing or has a value that is not allowed.
 *
 * @example
 * ```ts
 * // src/instrumentation.ts
 * export const register = () => validateEnv(envs);
 * ```
 */
export declare const validateEnv: (declaration: EnvDeclaration) => void;
