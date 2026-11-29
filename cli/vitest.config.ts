import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    testTimeout: 60_000,
    coverage: {
      provider: 'v8',
      // Network-facing modules (wallet, providers, chain calls, the CLI entry and
      // the scenario runner) are exercised by `hourmark demo` against a live
      // network, not by unit tests.
      include: ['src/demo/data.ts', 'src/store.ts', 'src/secrets.ts', 'src/owner-only.ts', 'src/chain/config.ts', 'src/chain/sync-progress.ts', 'src/audit-target.ts'],
      thresholds: { lines: 80, functions: 80, branches: 70, statements: 80 },
    },
  },
});
