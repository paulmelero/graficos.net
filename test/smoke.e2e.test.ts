import { existsSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { setup, url, useTestContext } from '@nuxt/test-utils/e2e'
import { describe, expect, it } from 'vitest'

await setup({
  rootDir: fileURLToPath(new URL('..', import.meta.url)),
  build: true,
  server: true,
  nuxtConfig: {
    nitro: { preset: 'node-server' },
    content: { database: { type: 'sqlite', filename: '.data/smoke-content.sqlite' } },
  },
})

const routes = [
  '/',
  '/blog',
  '/blog/2026-01-13-what-is-a-senior-engineer',
  '/blog/tag/typescript',
  '/collections',
  '/collections/fonts',
  '/contact',
  '/newsletter',
  '/newsletter/drops',
  '/newsletter/drop-001',
  '/opensource',
  '/opensource/graficos-net',
  '/privacy',
  '/slashes',
  '/slashes/uses',
]

describe('smoke', () => {
  it.each(routes)('renders %s', async (route) => {
    const response = await fetch(url(route))

    expect(response.status).toBe(200)
    expect(await response.text()).toContain('<!DOCTYPE html>')
  })

  // Guards `nitro.prerender.crawlLinks`: without it, wildcard route rules only emit the index pages.
  it.each([
    ['slashes/now', 'Now'],
    ['opensource', 'Open Source Software Projects'],
    ['opensource/graficos-net', 'graficos.net'],
    ['blog/2026-01-13-what-is-a-senior-engineer', 'What is a Senior Engineer'],
  ])('prerenders %s', (route, expected) => {
    const context = useTestContext()
    const outputDir = resolve(context.nuxt!.options.nitro.output.dir, 'public', `${route}.html`)

    expect(existsSync(outputDir), `${route}.html should exist in the prerendered output`).toBe(true)
    expect(readFileSync(outputDir, 'utf8')).toContain(expected)
  })

  it('renders a 404 page', async () => {
    const response = await fetch(url('/this-route-does-not-exist'))

    expect(response.status).toBe(404)
  })

  it('ships the static 404 page used by Cloudflare assets', () => {
    const context = useTestContext()
    const page = resolve(context.nuxt!.options.nitro.output.dir, 'public', '404.html')

    expect(existsSync(page), '404.html should be copied to the public output').toBe(true)
    expect(readFileSync(page, 'utf8')).toContain('Page not found')
  })

  // Keep idle prefetch bandwidth low. If Speed Brain is enabled again, Cloudflare
  // refuses every prefetch to a Worker route, so the cap would have to be zero.
  it('prefetches only small chunks', () => {
    const context = useTestContext()
    const publicDir = resolve(context.nuxt!.options.nitro.output.dir, 'public')
    const html = readFileSync(resolve(publicDir, 'index.html'), 'utf8')
    const links = [...html.matchAll(/<link rel="prefetch"[^>]*href="\/_nuxt\/([^"]+)"/g)].map((match) => match[1])

    expect(links.length).toBeGreaterThan(0)
    for (const file of links) {
      expect(statSync(resolve(publicDir, '_nuxt', file)).size).toBeLessThanOrEqual(100 * 1024)
    }
  })

  it('serves the Atom feed', async () => {
    const response = await fetch(url('/feed'))

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('application/atom+xml')

    const body = await response.text()

    expect(body).toContain('<feed xmlns="http://www.w3.org/2005/Atom">')
    expect(body).toContain('<title>graficos.net</title>')
    expect(body).toContain('<entry>')
    expect(body).toContain('https://graficos.net/blog/2026-01-13-what-is-a-senior-engineer')
  })
})
