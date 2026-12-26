const withEnv = config => ({
  ...config,
  env: {
    ...config.env,
    CLIENT_ENVS: JSON.stringify(Object.fromEntries(Object.entries(process.env).filter(([name]) => name.startsWith('NEXT_PUBLIC_'))))
  }
});

export { withEnv };
//# sourceMappingURL=withEnv.js.map
