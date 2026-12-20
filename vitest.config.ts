import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: 'node',
    globals: true,
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true,
      },
    },
    testTimeout: 15000,
    env: {
      DATABASE_URL: './test.db',
      JWT_SECRET: 'test-jwt-secret-key-for-vitest-runs-only',
      APP_URL: 'http://localhost:3000',
    },
  },
});
