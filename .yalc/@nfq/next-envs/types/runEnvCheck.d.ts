/**
 * The outcome of `runEnvCheck`: the text to print, where to print it and the exit code of the command.
 */
export interface EnvCheckResult {
    /**
     * `0` when the environment is complete, `1` when there is a problem or the declaration cannot be read.
     */
    exitCode: 0 | 1;
    /**
     * The text to print: one line per problem, the all-clear, or why the check could not run.
     */
    message: string;
    /**
     * `stdout` for the check's result, `stderr` when the check could not run.
     */
    stream: 'stderr' | 'stdout';
}
/**
 * Checks the environment of a folder against a project's declaration, as the `nfq-check-env` command does.
 * It loads the `.env` files of the folder the way Next.js does, imports the declaration file (TypeScript runs directly in Node.js 22.18 and later) and reads its `envs` export.
 * The problems of the whole declaration are reported at once.
 *
 * @param declarationPath The path of the declaration file, relative to the folder.
 * @param cwd             The project folder; defaults to the current folder.
 * @returns The text to print, its stream and the exit code.
 *
 * @example
 * ```ts
 * const result = await runEnvCheck('src/shared/configs/envs.ts');
 * ```
 */
export declare const runEnvCheck: (declarationPath: string | undefined, cwd?: string) => Promise<EnvCheckResult>;
