#!/usr/bin/env node
'use strict';

var path = require('path');
var url = require('url');
var env = require('@next/env');

function _interopDefault (e) { return e && e.__esModule ? e : { default: e }; }

var path__default = /*#__PURE__*/_interopDefault(path);

const checkVariable = (name, rule, value) => {
  const options = rule === true ? {} : rule;
  if (value === undefined || value === '') {
    return options.required === false ? [] : [`${name} is missing.`];
  }
  if (options.allowed && !options.allowed.includes(value)) {
    return [`${name} is "${value}", allowed are ${options.allowed.join(', ')}.`];
  }
  return [];
};
const findEnvProblems = (declaration, env) => Object.entries(declaration).flatMap(([name, rule]) => checkVariable(name, rule, env[name]));

const runEnvCheck = async (declarationPath, cwd = process.cwd()) => {
  if (!declarationPath) {
    return {
      exitCode: 1,
      message: 'Usage: nfq-check-env <declaration file> (for example src/shared/configs/envs.ts).\n',
      stream: 'stderr'
    };
  }
  env.loadEnvConfig(cwd);
  const declarationUrl = url.pathToFileURL(path__default.default.resolve(cwd, declarationPath)).href;
  let declarationModule;
  try {
    declarationModule = await import(declarationUrl);
  } catch (error) {
    return {
      exitCode: 1,
      message: `${declarationPath} could not be read: ${error instanceof Error ? error.message : String(error)}\n`,
      stream: 'stderr'
    };
  }
  if (!declarationModule.envs) {
    return {
      exitCode: 1,
      message: `${declarationPath} has no export named envs.\n`,
      stream: 'stderr'
    };
  }
  const problems = findEnvProblems(declarationModule.envs, process.env);
  return {
    exitCode: problems.length > 0 ? 1 : 0,
    message: problems.length > 0 ? `${problems.join('\n')}\n` : 'The environment is complete.\n',
    stream: 'stdout'
  };
};

const main = async () => {
  const result = await runEnvCheck(process.argv[2]);
  process[result.stream].write(result.message);
  process.exitCode = result.exitCode;
};
const [printWarning] = process.listeners('warning');
process.removeAllListeners('warning');
process.on('warning', warning => {
  if (warning.code !== 'MODULE_TYPELESS_PACKAGE_JSON') {
    printWarning(warning);
  }
});
void main();
//# sourceMappingURL=cli.js.map
