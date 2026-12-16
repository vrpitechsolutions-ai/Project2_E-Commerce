import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    setupFiles: ['./tests/setup.js'],
    fileParallelism: false, // the tests share one real database, so run one file at a time
    testTimeout: 30_000,
    hookTimeout: 30_000,
  },
});
