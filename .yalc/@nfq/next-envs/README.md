<div id="top"></div>

# @nfq/next-envs

[![CI](https://github.com/nfqde/nfq-next-envs/actions/workflows/ci.yml/badge.svg)](https://github.com/nfqde/nfq-next-envs/actions/workflows/ci.yml)

---

1. [Description](#description)
2. [Getting started](#getting-started)
    1. [Installation](#installation)
    2. [PeerDependencies](#peerdependencies)
3. [Usage](#usage)
    1. [Declare your variables](#declare-your-variables)
    2. [Read them on the server](#read-them-on-the-server)
    3. [Read them in the browser](#read-them-in-the-browser)
    4. [Check them at server start](#check-them-at-server-start)
    5. [Check them on demand](#check-them-on-demand)
4. [Props](#props)
    1. [EnvDeclaration](#envdeclaration)
    2. [createServerEnv](#createserverenv)
    3. [createClientEnv](#createclientenv)
    4. [withEnv](#withenv)
    5. [validateEnv](#validateenv)
    6. [findEnvProblems](#findenvproblems)
    7. [nfq-check-env](#nfq-check-env)
    8. [Types](#types)
5. [Support](#support)

---

## Description: [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

One typed declaration of all environment variables of a Next.js project, server and browser, in one file:

- The values come typed from the declaration: every variable as a string or as the union of its allowed values, optional ones as `undefined` too.
- Server code gets all variables, browser code only the `NEXT_PUBLIC_` ones, each through one `processEnv` object.
- The server checks the environment when it starts and reports every missing or wrong variable at once, instead of failing at the first request that needs one.
- The `nfq-check-env` command runs the same check on demand, for example in CI or before a deployment.

A new variable is one line in the declaration. Nothing is generated and no editor extension is needed.

<p align="right">(<a href="#top">back to top</a>)</p>

---

## Getting started

To setup the project locally follow the next steps:

### Installation

To install the package run
```sh
npm install @nfq/next-envs
```
if you are on yarn
```sh
yarn add @nfq/next-envs
```
or on pnpm
```sh
pnpm install @nfq/next-envs
```

### PeerDependencies:

None. The package brings `@next/env` for the `nfq-check-env` command. It needs Node.js 22.18 or later, which runs the TypeScript declaration file directly.

<p align="right">(<a href="#top">back to top</a>)</p>

---

## Usage

```ts
import {createClientEnv, createServerEnv, findEnvProblems, validateEnv, withEnv} from '@nfq/next-envs';
import type {ClientEnvValues, EnvDeclaration, EnvRule, EnvValues} from '@nfq/next-envs';
```

### Declare your variables

Declare every variable of the project, server and browser, in one file. It holds only the declaration and is the only file you edit to add a variable:

```ts
// src/shared/configs/envs.ts
import type {EnvDeclaration} from '@nfq/next-envs';

export const envs = {
    FEATURE_ENV: {
        allowed: ['dev', 'live', 'stage', 'test'],
        required: false
    },
    NEXT_PUBLIC_BASE_URL: true,
    SESSION_PASSWORD: true
} as const satisfies EnvDeclaration;
```

Each variable has one of three forms:

| Form                | Meaning                                   | Type of the value                      |
| ------------------- | ----------------------------------------- | -------------------------------------- |
| `true`              | required, any value                       | `string`                               |
| `{allowed: [...]}`  | required, only these values               | `'dev' \| 'live' \| 'stage' \| 'test'` |
| `{required: false}` | optional (can be combined with `allowed`) | `string \| undefined`                  |

Browser variables start with `NEXT_PUBLIC_`. Next.js writes their values into the bundle at build time, so nothing secret belongs there. Every other variable is only available on the server.

Keep `as const satisfies EnvDeclaration`: `as const` keeps the allowed values as literals for the types, `satisfies` checks the shape of the declaration.

> [!IMPORTANT]
>
> The `nfq-check-env` command imports this file directly with Node.js, without your bundler or path aliases. So the declaration may only import types (`import type`), and its export has to be named `envs`.

### Read them on the server

```ts
// src/server/configs/env.ts
import {createServerEnv} from '@nfq/next-envs';

import {envs} from 'GlobalShared/configs/envs';

export const processEnv = createServerEnv(envs);
```

```ts
// anywhere on the server
import {processEnv} from 'ServerConfigs/env';

processEnv.SESSION_PASSWORD; // string
processEnv.FEATURE_ENV; // 'dev' | 'live' | 'stage' | 'test' | undefined
```

`createServerEnv` reads every declared variable from `process.env` when the module is loaded. Variables that are not declared are not part of the object.

### Read them in the browser

Wrap your Next.js configuration with `withEnv`:

```js
// next.config.js
const {withEnv} = require('@nfq/next-envs');

module.exports = withEnv({
    reactStrictMode: true
});
```

```ts
// src/client/configs/env.ts
import {createClientEnv} from '@nfq/next-envs';

import {envs} from 'GlobalShared/configs/envs';

export const processEnv = createClientEnv(envs);
```

```ts
// anywhere in the browser code
import {processEnv} from 'ClientConfigs/env';

processEnv.NEXT_PUBLIC_BASE_URL; // string
processEnv.SESSION_PASSWORD; // type error: not a browser variable
```

Next.js only puts a `NEXT_PUBLIC_` variable into the bundle where the code literally says `process.env.NEXT_PUBLIC_<NAME>`. `withEnv` instead collects every `NEXT_PUBLIC_` variable of the build environment into one `CLIENT_ENVS` entry of the `env` option, which Next.js inlines. `createClientEnv` reads it and keeps only the declared variables. The values are the ones of the build, as always with `NEXT_PUBLIC_` variables: set them when the build runs.

### Check them at server start

```ts
// src/instrumentation.ts
import {validateEnv} from '@nfq/next-envs';

import {envs} from 'GlobalShared/configs/envs';

export const register = () => validateEnv(envs);
```

Next.js calls `register()` once when the server starts. `validateEnv` checks the declaration in the Node.js runtime and throws one `AggregateError` with every problem, so the server does not start with a broken configuration:

```
AggregateError: The environment is incomplete.
  [errors]: [
    Error: FEATURE_ENV is "prod", allowed are dev, live, stage, test.
    Error: SESSION_PASSWORD is missing.
  ]
```

A variable is missing when it is not set or set to an empty string.

### Check them on demand

```json
{
    "scripts": {
        "check:env": "nfq-check-env src/shared/configs/envs.ts"
    }
}
```

`nfq-check-env` loads the `.env` files of the current folder the way Next.js does, checks them against the declaration and prints every problem, or `The environment is complete.` The exit code is `1` when there is a problem, otherwise `0`.

<p align="right">(<a href="#top">back to top</a>)</p>

---

## Props

### EnvDeclaration

```ts
type EnvDeclaration = Record<string, EnvRule | true>;
```

| Value                                    | Description                                                                         |
| ---------------------------------------- | ----------------------------------------------------------------------------------- |
| `true`                                   | The variable is required and may have any value.                                    |
| [EnvRule](#types) with `allowed`         | The variable must have one of these values.                                         |
| [EnvRule](#types) with `required: false` | The variable may be missing; if it is set, it is still checked against `allowed`. |

### createServerEnv

```ts
createServerEnv<Declaration extends EnvDeclaration>(declaration: Declaration): EnvValues<Declaration>
```

| Param       | type                              | required           | Description                                                     |
| ----------- | --------------------------------- | :----------------: | --------------------------------------------------------------- |
| declaration | [EnvDeclaration](#envdeclaration) | :white_check_mark: | Your declaration. Returns the value of every declared variable. |

### createClientEnv

```ts
createClientEnv<Declaration extends EnvDeclaration>(declaration: Declaration): ClientEnvValues<Declaration>
```

| Param       | type                              | required           | Description                                                                                                |
| ----------- | --------------------------------- | :----------------: | ---------------------------------------------------------------------------------------------------------- |
| declaration | [EnvDeclaration](#envdeclaration) | :white_check_mark: | Your declaration. Returns the build-time value of every declared `NEXT_PUBLIC_` variable. Needs `withEnv`. |

### withEnv

```ts
withEnv<Config extends {env?: Record<string, string | undefined>}>(config: Config)
```

| Param  | type   | required           | Description                                                                                           |
| ------ | ------ | :----------------: | ----------------------------------------------------------------------------------------------------- |
| config | object | :white_check_mark: | Your Next.js configuration. Returns it with `env.CLIENT_ENVS` added; existing `env` entries are kept. |

### validateEnv

```ts
validateEnv(declaration: EnvDeclaration): void
```

| Param       | type                              | required           | Description                                                                                                                           |
| ----------- | --------------------------------- | :----------------: | ------------------------------------------------------------------------------------------------------------------------------------- |
| declaration | [EnvDeclaration](#envdeclaration) | :white_check_mark: | Your declaration. Throws an `AggregateError` with one `Error` per problem; does nothing outside the Node.js runtime (`NEXT_RUNTIME`). |

### findEnvProblems

```ts
findEnvProblems(declaration: EnvDeclaration, env: Record<string, string | undefined>): string[]
```

| Param       | type                                  | required           | Description                                                                                                  |
| ----------- | ------------------------------------- | :----------------: | ------------------------------------------------------------------------------------------------------------ |
| declaration | [EnvDeclaration](#envdeclaration)     | :white_check_mark: | Your declaration.                                                                                            |
| env         | Record\<string, string \| undefined\> | :white_check_mark: | The environment to check, usually `process.env`. Returns one sentence per problem, empty when there is none. |

### nfq-check-env

```sh
nfq-check-env <declaration file>
```

| Argument         | required           | Description                                                                                                                       |
| ---------------- | :----------------: | --------------------------------------------------------------------------------------------------------------------------------- |
| declaration file | :white_check_mark: | Path of the file that exports `envs`, relative to the current folder. Without it the command prints its usage and exits with `1`. |

### Types

```ts
interface EnvRule {
    allowed?: readonly string[];
    required?: false;
}

type EnvDeclaration = Record<string, EnvRule | true>;

// every declared variable: required ones as string or their allowed values, optional ones may be undefined
type EnvValues<Declaration extends EnvDeclaration>;

// only the NEXT_PUBLIC_ variables of EnvValues
type ClientEnvValues<Declaration extends EnvDeclaration>;
```

<p align="right">(<a href="#top">back to top</a>)</p>

---

## Support

Christoph Kruppe - [https://github.com/ckruppe] - c.kruppe@nfq.de  

<p align="right">(<a href="#top">back to top</a>)</p>
