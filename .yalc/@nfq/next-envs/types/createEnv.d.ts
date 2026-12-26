import type { ClientEnvValues, EnvDeclaration, EnvValues } from './types';
/**
 * Reads the values of every declared variable on the server, typed from the declaration.
 * Server code reads variables only through the returned object; `validateEnv` has checked them at server start.
 *
 * @param declaration The project's declaration.
 * @returns The values of all declared variables.
 *
 * @example
 * ```ts
 * // src/server/configs/env.ts
 * export const processEnv = createServerEnv(envs);
 * ```
 */
export declare const createServerEnv: <const Declaration extends EnvDeclaration>(declaration: Declaration) => EnvValues<Declaration>;
/**
 * Reads the values of the declared browser variables (`NEXT_PUBLIC_…`), typed from the declaration.
 * `withEnv` puts every `NEXT_PUBLIC_` variable of the build environment into `CLIENT_ENVS`, so the values are fixed at build time;
 * the declaration limits them to the declared ones.
 *
 * @param declaration The project's declaration.
 * @returns The values of the declared browser variables.
 *
 * @example
 * ```ts
 * // src/client/configs/env.ts
 * export const processEnv = createClientEnv(envs);
 * ```
 */
export declare const createClientEnv: <const Declaration extends EnvDeclaration>(declaration: Declaration) => ClientEnvValues<Declaration>;
