import { findEnvProblems } from './findEnvProblems.js';

const validateEnv = declaration => {
  if (process.env.NEXT_RUNTIME !== 'nodejs') {
    return;
  }
  const problems = findEnvProblems(declaration, process.env);
  if (problems.length > 0) {
    throw new AggregateError(problems.map(problem => new Error(problem)), 'The environment is incomplete.');
  }
};

export { validateEnv };
//# sourceMappingURL=validateEnv.js.map
