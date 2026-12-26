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

export { findEnvProblems };
//# sourceMappingURL=findEnvProblems.js.map
