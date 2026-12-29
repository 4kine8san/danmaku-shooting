import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    // 既定の入口は開発用の追加パッケージを要求するため、webpack と同じ配布版を使う
    alias: { phaser: 'phaser/dist/phaser.js' },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
  },
});
