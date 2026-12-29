import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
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

const extractJsonLd = (html: string): Record<string, unknown>[] =>
  [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(
    (match) => JSON.parse(match[1]) as Record<string, unknown>
  )

const routes = [
  '/',
  '/blog',
  '/blog/2026-01-13-what-is-a-senior-engineer',
  '/blog/tag/typescript',
  '/collections',
  '/collections/fonts',
  '/topics',
  '/topics/css',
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

  it.each([
    ['/', 'https://graficos.net/cover.png'],
    ['/blog', 'https://graficos.net/og/blog/index.png'],
    [
      '/blog/2026-01-13-what-is-a-senior-engineer',
      'https://graficos.net/og/blog/2026-01-13-what-is-a-senior-engineer.png',
    ],
    ['/blog/tag/typescript', 'https://graficos.net/og/blog/tag/typescript.png'],
    ['/collections/fonts', 'https://graficos.net/og/collections/fonts.png'],
    ['/newsletter/drop-001', 'https://graficos.net/og/newsletter/drop-001.png'],
    ['/topics/css', 'https://graficos.net/og/topics/css.png'],
    ['/opensource/graficos-net', 'https://graficos.net/og/open-source/graficos-net.png'],
    ['/slashes/uses', 'https://graficos.net/og/slashes/uses.png'],
    ['/contact', 'https://graficos.net/og/pages/contact.png'],
  ])('sets the Open Graph image on %s', async (route, image) => {
    const response = await fetch(url(route))
    expect(response.status).toBe(200)

    const body = await response.text()
    expect(body).toContain(`property="og:image" content="${image}"`)
    expect(body).toContain('content="summary_large_image"')
    expect(existsSync(fileURLToPath(new URL(`../public${new URL(image).pathname}`, import.meta.url)))).toBe(true)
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

  it('lists every published topic', async () => {
    const response = await fetch(url('/topics'))
    expect(response.status).toBe(200)

    const body = await response.text()
    const slugs = readdirSync(fileURLToPath(new URL('../content/topics', import.meta.url)))
      .filter((name) => name.endsWith('.md'))
      .map((name) => name.slice(0, -3))

    expect(slugs.length).toBeGreaterThan(0)
    for (const slug of slugs) {
      expect(body).toContain(`href="/topics/${slug}"`)
    }
    expect(body).toContain('href="/feed.xml"')
  })

  it('aggregates content across sections on a topic page', async () => {
    const response = await fetch(url('/topics/css'))
    expect(response.status).toBe(200)

    const body = await response.text()

    expect(body).toContain('Newsletter Drops')
    expect(body).toContain('Collections')
    expect(body).toContain('Blog posts')
    expect(body).toContain('href="/newsletter/drops"')
    expect(body).toContain('href="/collections"')
    expect(body).toContain('href="/blog"')
    expect(body).toContain('href="/newsletter/drop-002"')
    expect(body).toContain('href="/newsletter/drop-001"')
    expect(body).toContain('https://www.gss-lang.dev/')
    expect(body).toContain('href="/blog/2026-12-21-beyond-the-circle-slanted-theme-switch-with-view-transitions"')
    expect(body.indexOf('/newsletter/drop-002')).toBeLessThan(body.indexOf('/newsletter/drop-001'))
    expect(body).toContain('href="/topics/web-apis"')
    expect(body).toContain('rel="canonical"')
    expect(body).toContain('https://graficos.net/topics/css')
    expect(body).toContain('application/rss+xml')
    expect(body).toContain('/topics/css/feed.xml')
  })

  it('returns 404 for unknown topics and topic feeds', async () => {
    expect((await fetch(url('/topics/not-a-real-topic'))).status).toBe(404)
    expect((await fetch(url('/topics/not-a-real-topic/feed.xml'))).status).toBe(404)
  })

  it('serves the mixed RSS feed', async () => {
    const response = await fetch(url('/feed.xml'))
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('application/rss+xml')

    const body = await response.text()
    expect(body).toContain('<rss version="2.0"')
    expect(body).toContain('<category>Article</category>')
    expect(body).toContain('<category>Collection</category>')
    expect(body).toContain('<category>Newsletter</category>')
    expect(body).toContain(
      'https://graficos.net/blog/2026-12-21-beyond-the-circle-slanted-theme-switch-with-view-transitions'
    )
    expect(body).toContain('https://github.com/OskarLebuda/untainer')
    expect(body).toContain('https://graficos.net/newsletter/drop-002')
  })

  it('serves topic RSS feeds with all content types', async () => {
    const response = await fetch(url('/topics/css/feed.xml'))
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toContain('application/rss+xml')

    const body = await response.text()
    expect(body).toContain('<rss version="2.0"')
    expect(body).toContain('https://graficos.net/topics/css/feed.xml')
    expect(body).toContain('<category>Article</category>')
    expect(body).toContain('<category>Collection</category>')
    expect(body).toContain('<category>Newsletter</category>')
    expect(body).toContain(
      'https://graficos.net/blog/2026-12-21-beyond-the-circle-slanted-theme-switch-with-view-transitions'
    )
    expect(body).toContain('<guid isPermaLink="false">https://www.gss-lang.dev/</guid>')
    expect(body.indexOf(new Date('2026-12-21').toUTCString())).toBeLessThan(
      body.indexOf(new Date('2026-11-17').toUTCString())
    )
  })

  it.each([
    ['/blog/2026-01-13-what-is-a-senior-engineer', '/blog', 'Blog'],
    ['/newsletter/drop-001', '/newsletter/drops', 'Drops'],
    ['/topics/css', '/topics', 'Topics'],
    ['/opensource/graficos-net', '/opensource', 'Open Source'],
    ['/slashes/uses', '/slashes', 'Slash Pages'],
  ])('renders breadcrumb and BreadcrumbList JSON-LD on %s', async (route, parent, label) => {
    const response = await fetch(url(route))
    expect(response.status).toBe(200)

    const body = await response.text()
    expect(body).toContain('aria-label="Breadcrumb"')
    expect(body).toContain(`href="${parent}"`)
    expect(body).toContain(`>${label}<`)
    expect(body).toContain('"@type":"BreadcrumbList"')
    expect(body).toContain(`"item":"https://graficos.net${parent}"`)
  })

  it('renders WebSite and Person JSON-LD on the home page', async () => {
    const response = await fetch(url('/'))
    expect(response.status).toBe(200)

    const blocks = extractJsonLd(await response.text())
    const graph = blocks.find((block) => Array.isArray(block['@graph']))?.['@graph'] as Record<string, unknown>[]

    expect(graph).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ '@type': 'WebSite', name: 'graficos.net', url: 'https://graficos.net/' }),
        expect.objectContaining({
          '@type': 'Person',
          name: 'Paul Melero',
          sameAs: expect.arrayContaining(['https://github.com/paulmelero/']),
        }),
      ])
    )
  })

  it.each([
    ['/blog', 'Blog'],
    ['/blog/2026-01-13-what-is-a-senior-engineer', 'BlogPosting'],
    ['/blog/tag/typescript', 'CollectionPage'],
    ['/collections', 'CollectionPage'],
    ['/collections/fonts', 'CollectionPage'],
    ['/topics', 'CollectionPage'],
    ['/newsletter', 'Periodical'],
    ['/newsletter/drops', 'CollectionPage'],
    ['/newsletter/drop-001', 'Article'],
    ['/opensource', 'CollectionPage'],
    ['/opensource/graficos-net', 'SoftwareSourceCode'],
  ])('renders %s JSON-LD containing %s', async (route, type) => {
    const response = await fetch(url(route))
    expect(response.status).toBe(200)

    const blocks = extractJsonLd(await response.text())
    expect(blocks.map((block) => JSON.stringify(block))).toEqual(
      expect.arrayContaining([expect.stringContaining(`"@type":"${type}"`)])
    )
  })

  it('prerenders topic pages and feeds for static hosting', () => {
    const context = useTestContext()
    const publicDir = resolve(context.nuxt!.options.nitro.output.dir, 'public')

    expect(existsSync(resolve(publicDir, 'topics/css.html'))).toBe(true)
    expect(existsSync(resolve(publicDir, 'topics/css/feed.xml'))).toBe(true)
    expect(existsSync(resolve(publicDir, 'feed.xml'))).toBe(true)
  })
})
