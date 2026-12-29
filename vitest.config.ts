import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

// @nuxt/test-utils waits for a Vite config hook that Rsbuild never fires, so unit
// tests run without the Nuxt environment.
export default defineConfig({
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./app', import.meta.url)),
    },
  },
  test: {
    globals: true,
    include: ['app/**/*.test.ts', 'test/**/*.test.ts'],
    exclude: ['**/*.e2e.test.ts'],
  },
})
