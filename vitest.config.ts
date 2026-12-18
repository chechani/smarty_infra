import { defineConfig } from 'vitest/config';
import { resolve } from 'node:path';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['extension/tests/unit/**/*.test.ts'],
    globals: true
  },
  resolve: {
    alias: {
      '@shared': resolve(__dirname, 'shared/src')
    }
  }
});
