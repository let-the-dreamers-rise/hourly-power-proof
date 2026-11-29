import { defineConfig } from 'vitest/config';

// The demo engine runs the compiled contract, which works in Node as it does in
// the browser, so the engine is tested without the Vite WebAssembly plugins.
export default defineConfig({
  test: {
    include: ['test/**/*.test.ts', 'test/**/*.test.tsx'],
    environment: 'node',
    testTimeout: 120_000,
    coverage: {
      provider: 'v8',
      include: ['src/demo/**/*.ts', 'src/lib/**/*.ts', 'src/live/**/*.ts'],
      thresholds: { lines: 80, functions: 80, branches: 75, statements: 80 },
    },
  },
});
