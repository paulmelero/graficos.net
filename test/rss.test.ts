import { describe, expect, it } from 'vitest'

import { collectAllContent, collectTopicContent, topicContentItems } from '../app/config/topics'
import type { TopicContentSource } from '../app/config/topics'
import { createRssFeed } from '../server/utils/rss'

const sources: TopicContentSource = {
  blog: [
    {
      path: '/blog/view-transitions',
      title: 'View Transitions & <CSS>',
      summary: 'Do not lose the & or the <tags>',
      date: '2026-12-21',
      topics: ['css'],
    },
  ],
  newsletter: [
    {
      path: '/newsletter/drop-001',
      title: 'Drop 001',
      summary: 'Published issue',
      date: '2026-11-26',
      topics: ['css'],
    },
    {
      path: '/newsletter/drop-draft',
      title: 'Unpublished issue',
      summary: 'Hidden',
      date: '2026-12-24',
      draft: true,
      topics: ['css'],
    },
  ],
  collections: [
    {
      path: '/collections/gss-lang',
      title: 'GSS',
      link: 'https://example.com/gss?style=shaders&ref=graficos',
      createdAt: '2026-11-17',
      description: 'Shaders in CSS syntax',
      category: 'software-projects',
      topics: ['css'],
    },
  ],
}

describe('RSS serialization', () => {
  it('serializes mixed content as RSS 2.0 with stable absolute GUIDs and publication dates', () => {
    const items = topicContentItems(collectTopicContent('css', sources))

    const xml = createRssFeed({
      appName: 'graficos.net',
      appUrl: 'https://graficos.net',
      title: 'graficos.net — CSS',
      description: 'CSS topic feed',
      path: '/topics/css/feed.xml',
      items,
    })

    expect(xml).toContain('<rss version="2.0"')
    expect(xml).toContain('href="https://graficos.net/topics/css/feed.xml"')
    expect(xml).toContain('<guid isPermaLink="false">https://graficos.net/blog/view-transitions</guid>')
    expect(xml).toContain('<guid isPermaLink="false">https://example.com/gss?style=shaders&amp;ref=graficos</guid>')
    expect(xml).toContain(`<pubDate>${new Date('2026-12-21').toUTCString()}</pubDate>`)
    expect(xml).toContain('<category>Article</category>')
    expect(xml).toContain('<category>Collection</category>')
    expect(xml).toContain('<category>Newsletter</category>')
    expect(xml).toContain('<![CDATA[View Transitions & <CSS>]]>')
    expect(xml).not.toContain('Unpublished issue')

    // Ordering: newest first.
    expect(xml.indexOf('View Transitions')).toBeLessThan(xml.indexOf('Drop 001'))
    expect(xml.indexOf('Drop 001')).toBeLessThan(xml.indexOf('GSS'))

    // The GUID follows the canonical URL, not the mutable title.
    const renamed = createRssFeed({
      appName: 'graficos.net',
      appUrl: 'https://graficos.net',
      title: 'renamed',
      description: 'renamed',
      path: '/topics/css/feed.xml',
      items: [{ ...items[0]!, title: 'A New Title' }],
    })
    expect(renamed).toContain('<guid isPermaLink="false">https://graficos.net/blog/view-transitions</guid>')
  })

  it('builds the global feed from all content types and excludes drafts', () => {
    const xml = createRssFeed({
      appName: 'graficos.net',
      appUrl: 'https://graficos.net',
      title: 'graficos.net',
      description: 'Latest content',
      path: '/feed.xml',
      items: collectAllContent(sources),
    })

    expect(xml).toContain('https://graficos.net/blog/view-transitions')
    expect(xml).toContain('https://example.com/gss?style=shaders&amp;ref=graficos')
    expect(xml).toContain('https://graficos.net/newsletter/drop-001')
    expect(xml).not.toContain('Unpublished issue')
  })
})
