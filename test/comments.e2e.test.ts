import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { setup, url } from '@nuxt/test-utils/e2e'
import { afterAll, describe, expect, it } from 'vitest'

const commentsDir = fileURLToPath(new URL('../comments', import.meta.url))
const wranglerBin = fileURLToPath(new URL('../node_modules/.bin/wrangler', import.meta.url))
const persistRoot = mkdtempSync(join(tmpdir(), 'graficos-comments-smoke-'))
const persistDir = join(persistRoot, 'v3')

// Nuxt prepare reads the secret from the parent process, not setup({ env }).
process.env.NUXT_BETTER_AUTH_SECRET = 'comments-smoke-secret-0123456789abcdef0123456789abcdef'
process.env.NUXT_PUBLIC_SITE_URL = 'http://localhost:1337'

for (const config of ['wrangler.json', 'wrangler.auth.json']) {
  execFileSync(
    wranglerBin,
    [
      'd1',
      'migrations',
      'apply',
      'graficos-net-comments',
      '--local',
      '--persist-to',
      persistRoot,
      '--config',
      join(commentsDir, config),
    ],
    { stdio: 'pipe', env: { ...process.env, WRANGLER_SEND_METRICS: 'false' } }
  )
}

await setup({
  rootDir: commentsDir,
  dev: true,
  server: true,
  port: 1358,
  nuxtConfig: {
    nitro: { cloudflareDev: { persistDir } },
  },
})

afterAll(() => rmSync(persistRoot, { recursive: true, force: true }))

describe('comments smoke (dev)', () => {
  const resource = `blog/smoke-${Date.now()}`

  it('lists an empty thread', async () => {
    const response = await fetch(url(`/api/_comments/${resource}?limit=20`))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ items: [], nextCursor: null, hasMore: false })
  })

  it('rejects unauthenticated comment creation', async () => {
    const response = await fetch(url(`/api/_comments/${resource}`), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ body: 'should not be stored' }),
    })

    expect(response.status).toBe(401)
  })

  it('returns no session for anonymous visitors', async () => {
    const response = await fetch(url('/api/auth/get-session'))

    expect(response.status).toBe(200)
    expect(await response.json()).toBeNull()
  })

  it('rejects unauthenticated account deletion', async () => {
    const response = await fetch(url('/api/me'), { method: 'DELETE' })

    expect(response.status).toBe(401)
  })
})
