import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative paths, so one build works at the site root and under /preview/
  base: './',
  test: { include: ['tests/**/*.test.ts'] },
});
