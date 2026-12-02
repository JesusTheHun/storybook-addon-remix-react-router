import { defineProject } from 'vitest/config';

export default defineProject({
  // The addon is linked from the workspace and brings its own copies of these packages as dev
  // dependencies. They are peer dependencies of the published package, so the versions under test
  // here are the ones that must be used, exactly like a real project would : mismatched copies
  // break React element identity and router context.
  resolve: {
    dedupe: ['react', 'react-dom', 'react-router'],
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
    setupFiles: ['./setupTests.ts'],
    testTimeout: 20000,
  },
});
