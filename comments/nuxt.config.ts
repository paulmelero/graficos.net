import { fileURLToPath } from 'node:url'

const SITE_URL =
  process.env.NUXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === 'development' ? 'http://localhost:1337' : 'https://graficos.net')

// shortcut: nuxt-comments 0.5.2 provider omits the export @nuxtjs/better-auth 0.3.19 imports; drop once fixed upstream.
function commentsD1Compat(
  _options: unknown,
  nuxt: { hook: (name: string, cb: (providers: Record<string, { buildDatabaseCode: () => string }>) => void) => void }
) {
  nuxt.hook('better-auth:database:providers', (providers) => {
    const provider = providers['comments-d1']
    if (!provider) return
    providers['comments-d1'] = {
      ...provider,
      buildDatabaseCode: () =>
        `${provider.buildDatabaseCode()}\nexport function isRequestScopedDatabase() { return false }\n`,
    }
  })
}

export default defineNuxtConfig({
  modules: ['@graficos/nuxt-comments', commentsD1Compat, 'nitro-cloudflare-dev'],

  devtools: { enabled: false },

  compatibilityDate: '2025-07-20',

  devServer: { port: 1338 },

  nitro: {
    // nitro-cloudflare-dev resolves wrangler.json from the repo root when run as a subdir app.
    cloudflareDev: {
      configPath: fileURLToPath(new URL('./wrangler.json', import.meta.url)),
      persistDir: fileURLToPath(new URL('./.wrangler/state/v3', import.meta.url)),
    },
  },

  runtimeConfig: {
    public: {
      siteUrl: SITE_URL,
    },
  },

  // Nitro 3: build-only preset (name differs from Nitro v2's `cloudflare`).
  // Dev runs Node + nitro-cloudflare-dev; the preset's workerd runner fails on node:worker_threads.
  $production: {
    nitro: {
      preset: 'cloudflare-module',
    },
  },

  comments: {
    database: { binding: 'DB' },
    auth: { database: { binding: 'DB' } },
    reactions: { enabled: true, types: ['like'] },
    // In-memory limiter is per-isolate; off outside production builds so local dev is not throttled.
    rateLimiter: process.env.CI || process.env.NODE_ENV !== 'production' ? 'none' : 'memory',
  },
})
