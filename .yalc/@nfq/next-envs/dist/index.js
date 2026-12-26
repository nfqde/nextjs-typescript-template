'use strict';

const createServerEnv = declaration => Object.fromEntries(Object.keys(declaration).map(name => [name, process.env[name]]));
const createClientEnv = declaration => {
  const values = JSON.parse(process.env.CLIENT_ENVS ?? '{}');
  return Object.fromEntries(Object.keys(declaration).filter(name => name.startsWith('NEXT_PUBLIC_')).map(name => [name, values[name]]));
};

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

const validateEnv = declaration => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') {
    return;
  }
  const problems = findEnvProblems(declaration, process.env);
  if (problems.length > 0) {
    throw new AggregateError(problems.map(problem => new Error(problem)), 'The environment is incomplete.');
  }
};

const withEnv = config => ({
  ...config,
  env: {
    ...config.env,
    CLIENT_ENVS: JSON.stringify(Object.fromEntries(Object.entries(process.env).filter(([name]) => name.startsWith('NEXT_PUBLIC_'))))
  }
});

exports.createClientEnv = createClientEnv;
exports.createServerEnv = createServerEnv;
exports.findEnvProblems = findEnvProblems;
exports.validateEnv = validateEnv;
exports.withEnv = withEnv;
//# sourceMappingURL=index.js.map
