import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    fileParallelism: false,
    env: {
      DATABASE_URL: 'postgres://tracker:tracker@localhost:5433/tracker_test',
      JWT_SECRET: 'test-secret',
    },
  },
});
