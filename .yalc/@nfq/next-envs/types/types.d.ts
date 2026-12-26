/**
 * What the declaration says about one variable when it is more than "required, any value".
 * Both fields are optional: a rule with only `allowed` is a required variable with a fixed set of values.
 */
export interface EnvRule {
    /**
     * The values the variable may have; any other value is reported as wrong.
     */
    allowed?: readonly string[];
    /**
     * `false` when the variable may be missing; a variable that is set is still checked against `allowed`.
     */
    required?: false;
}
/**
 * The declaration of a project's environment variables: each variable name mapped to `true` (required, any value) or to its rule.
 * Browser variables start with `NEXT_PUBLIC_`; every other variable is only available on the server.
 */
export type EnvDeclaration = Record<string, EnvRule | true>;
/**
 * The value type of one declared variable: the union of its allowed values, or any string.
 */
type EnvValue<Rule> = Rule extends {
    allowed: readonly (infer Value)[];
} ? Value : string;
/**
 * Whether a declared variable may be missing: `true` for a rule with `required: false`, otherwise `false`.
 */
type IsOptional<Rule> = Rule extends {
    required: false;
} ? true : false;
/**
 * The typed values of all variables of a declaration, as `createServerEnv` returns them.
 * Required variables are strings (or their allowed values); variables with `required: false` may be `undefined`.
 */
export type EnvValues<Declaration extends EnvDeclaration> = {
    [Name in keyof Declaration as IsOptional<Declaration[Name]> extends true ? never : Name]: EnvValue<Declaration[Name]>;
} & {
    [Name in keyof Declaration as IsOptional<Declaration[Name]> extends true ? Name : never]?: EnvValue<Declaration[Name]>;
};
/**
 * The typed values of the browser variables (`NEXT_PUBLIC_…`) of a declaration, as `createClientEnv` returns them.
 */
export type ClientEnvValues<Declaration extends EnvDeclaration> = Pick<EnvValues<Declaration>, Extract<keyof EnvValues<Declaration>, `NEXT_PUBLIC_${string}`>>;
export {};
