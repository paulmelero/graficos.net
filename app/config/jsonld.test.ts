import { describe, expect, it } from 'vitest'

import {
  buildBlogPosting,
  buildCollectionPage,
  buildNewsletterArticle,
  buildSoftwareSourceCode,
  buildWebsite,
} from './jsonld'

const baseUrl = 'https://graficos.net'

describe('JSON-LD builders', () => {
  it('describes the website and its author on the home page', () => {
    const data = buildWebsite(baseUrl)
    const [website, person] = data['@graph'] as Record<string, unknown>[]

    expect(data['@context']).toBe('https://schema.org')
    expect(website).toMatchObject({
      '@type': 'WebSite',
      '@id': 'https://graficos.net/#website',
      name: 'graficos.net',
      url: 'https://graficos.net/',
      inLanguage: 'en',
      publisher: { '@id': 'https://graficos.net/#person' },
    })
    expect(person).toMatchObject({
      '@type': 'Person',
      '@id': 'https://graficos.net/#person',
      name: 'Paul Melero',
      jobTitle: 'Web Engineer',
      sameAs: expect.arrayContaining(['https://github.com/paulmelero/', 'https://www.linkedin.com/in/paulmelero/']),
    })
  })

  it('builds a self-contained BlogPosting with absolute URLs', () => {
    const data = buildBlogPosting(baseUrl, {
      url: '/blog/test-post',
      title: 'Test post',
      description: 'A test post',
      image: '/images/uploads/test.png',
      datePublished: '2026-01-13',
      dateModified: '2026-02-02',
      lang: 'EN',
      keywords: ['TypeScript', 'Web'],
    })

    expect(data).toMatchObject({
      '@type': 'BlogPosting',
      url: 'https://graficos.net/blog/test-post',
      mainEntityOfPage: { '@type': 'WebPage', '@id': 'https://graficos.net/blog/test-post' },
      headline: 'Test post',
      description: 'A test post',
      image: 'https://graficos.net/images/uploads/test.png',
      datePublished: '2026-01-13',
      dateModified: '2026-02-02',
      keywords: 'TypeScript, Web',
      inLanguage: 'en',
      author: { '@type': 'Person', name: 'Paul Melero' },
      publisher: { '@type': 'Person', name: 'Paul Melero' },
      isPartOf: { '@type': 'Blog', '@id': 'https://graficos.net/blog#blog' },
    })
  })

  it('falls back to the cover image and links newsletter drops to GRAFICOZZ', () => {
    const data = buildNewsletterArticle(baseUrl, {
      url: '/newsletter/drop-001',
      title: 'Drop 001',
      description: 'First drop',
      datePublished: '2026-11-26',
    })

    expect(data).toMatchObject({
      '@type': 'Article',
      image: 'https://graficos.net/cover.png',
      inLanguage: 'en',
      isPartOf: {
        '@type': 'Periodical',
        '@id': 'https://graficos.net/newsletter#newsletter',
        name: 'GRAFICOZZ',
      },
    })
  })

  it('describes software projects with repository and SPDX license URLs', () => {
    const data = buildSoftwareSourceCode(baseUrl, {
      pageUrl: '/opensource/graficos-net',
      name: 'graficos.net',
      description: 'Source code of this website',
      url: 'https://graficos.net',
      repositoryUrl: 'https://github.com/paulmelero/graficos.net',
      license: 'MIT',
      keywords: ['Nuxt', 'Vue'],
    })

    expect(data).toMatchObject({
      '@type': 'SoftwareSourceCode',
      url: 'https://graficos.net',
      mainEntityOfPage: { '@id': 'https://graficos.net/opensource/graficos-net' },
      codeRepository: 'https://github.com/paulmelero/graficos.net',
      license: 'https://spdx.org/licenses/MIT.html',
      keywords: 'Nuxt, Vue',
    })
  })

  it('keeps ordered absolute URLs in collection item lists', () => {
    const data = buildCollectionPage(baseUrl, {
      url: '/collections/fonts',
      name: 'Fonts - Collections',
      description: 'Fonts I like',
      items: [
        { name: 'Allo', url: 'https://allo.joshpuckett.me/', description: 'A friendly variable font' },
        { name: 'Local', url: '/collections/local', description: 'A local item' },
      ],
    })

    expect(data).toMatchObject({
      '@type': 'CollectionPage',
      url: 'https://graficos.net/collections/fonts',
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: 2,
        itemListElement: [
          { '@type': 'ListItem', position: 1, url: 'https://allo.joshpuckett.me/', name: 'Allo' },
          { '@type': 'ListItem', position: 2, url: 'https://graficos.net/collections/local', name: 'Local' },
        ],
      },
    })
  })
})
