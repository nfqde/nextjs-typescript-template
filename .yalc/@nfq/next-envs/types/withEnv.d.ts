/**
 * The part of a Next.js configuration `withEnv` touches: the `env` option, which Next.js writes into the bundle at build time.
 */
interface ConfigWithEnv {
    /**
     * The variables Next.js inlines as `process.env.<NAME>` in server and browser code.
     */
    env?: Record<string, string | undefined>;
}
/**
 * Adds `CLIENT_ENVS` to the `env` option of a Next.js configuration: every `NEXT_PUBLIC_` variable of the build environment as one JSON string.
 * Next.js inlines it at build time, so `createClientEnv` can read the browser variables without a literal `process.env.NEXT_PUBLIC_…` per variable.
 * Existing `env` entries are kept.
 *
 * @param config The Next.js configuration.
 * @returns The configuration with `env.CLIENT_ENVS`.
 *
 * @example
 * ```js
 * // next.config.js
 * const {withEnv} = require('@nfq/next-envs');
 *
 * module.exports = withEnv({reactStrictMode: true});
 * ```
 */
export declare const withEnv: <Config extends ConfigWithEnv>(config: Config) => Config & {
    env: {
        CLIENT_ENVS: string;
    };
};
export {};
