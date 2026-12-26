import type { EnvDeclaration } from './types';
/**
 * Lists every missing or wrong variable of a declaration at once.
 * `validateEnv` calls it at server start and the `nfq-check-env` command on demand; both pass the whole environment.
 *
 * @param declaration The project's declaration.
 * @param env         The environment to check, usually `process.env`.
 * @returns One sentence per problem; empty when the environment is complete.
 *
 * @example
 * ```ts
 * const problems = findEnvProblems(envs, process.env);
 * ```
 */
export declare const findEnvProblems: (declaration: EnvDeclaration, env: Record<string, string | undefined>) => string[];
