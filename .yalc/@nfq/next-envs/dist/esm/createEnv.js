const createServerEnv = declaration => Object.fromEntries(Object.keys(declaration).map(name => [name, process.env[name]]));
const createClientEnv = declaration => {
  const values = JSON.parse(process.env.CLIENT_ENVS ?? '{}');
  return Object.fromEntries(Object.keys(declaration).filter(name => name.startsWith('NEXT_PUBLIC_')).map(name => [name, values[name]]));
};

export { createClientEnv, createServerEnv };
//# sourceMappingURL=createEnv.js.map
