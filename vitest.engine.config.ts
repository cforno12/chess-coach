import { defineConfig } from 'vitest/config'

// Slow checks that run every puzzle through Stockfish: `npm run check:engine`.
export default defineConfig({
  test: { environment: 'node', include: ['scripts/**/*.test.ts'], testTimeout: 900_000, fileParallelism: false },
})
