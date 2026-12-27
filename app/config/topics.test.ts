import { describe, expect, it } from 'vitest'

import type { TopicContentSource } from './topics'
import {
  collectAllContent,
  collectTopicContent,
  findInvalidTopicReferences,
  groupTopics,
  topicContentCount,
  topicContentItems,
  topicSlugFromPath,
} from './topics'

const sources: TopicContentSource = {
  blog: [
    {
      path: '/blog/old',
      title: 'Old article',
      summary: 'Old excerpt',
      date: '2024-01-01',
      topics: ['css', 'css'],
    },
    {
      path: '/blog/new',
      title: 'New article',
      description: 'New excerpt',
      date: '2026-12-01',
      topics: ['css', 'web-apis'],
    },
    { path: '/blog/untagged', title: 'Untagged', summary: 'No topic', date: '2026-12-20', topics: [] },
  ],
  newsletter: [
    { path: '/newsletter/drop-001', title: 'Drop 1', summary: 'Published', date: '2026-11-01', topics: ['css'] },
    {
      path: '/newsletter/drop-002',
      title: 'Drop 2 draft',
      summary: 'Unpublished',
      date: '2026-12-20',
      draft: true,
      topics: ['css'],
    },
  ],
  collections: [
    {
      path: '/collections/gss',
      title: 'GSS',
      link: 'https://example.com/gss',
      createdAt: '2026-11-17',
      description: 'Shaders in CSS syntax',
      category: 'software-projects',
      topics: ['css'],
    },
  ],
}

describe('topics config', () => {
  it('derives topic slugs from content paths', () => {
    expect(topicSlugFromPath('/topics/browser-computing')).toBe('browser-computing')
    expect(topicSlugFromPath('topics/css/')).toBe('css')
  })

  it('groups topics in editorial order and drops empty groups', () => {
    const groups = groupTopics([
      { title: 'Open', group: 'open-web' },
      { title: 'Design', group: 'design-creativity' },
      { title: 'Loose' },
    ])

    expect(groups.map((group) => group.slug)).toEqual(['design-creativity', 'open-web', 'other'])
    expect(groups.at(-1)?.label).toBe('More topics')
  })

  it('finds invalid topic references and ignores duplicates', () => {
    expect(findInvalidTopicReferences(['css', 'css', 'nope'], ['css', 'web-apis'])).toEqual(['nope'])
  })

  it('aggregates each content type, newest first, without drafts or duplicates', () => {
    const content = collectTopicContent('css', sources)

    expect(content.newsletter.map((item) => item.href)).toEqual(['/newsletter/drop-001'])
    expect(content.articles.map((item) => item.title)).toEqual(['New article', 'Old article'])
    expect(content.articles[0]?.description).toBe('New excerpt')
    expect(content.collections).toEqual([
      {
        kind: 'collection',
        title: 'GSS',
        href: 'https://example.com/gss',
        date: '2026-11-17',
        description: 'Shaders in CSS syntax',
        collectionCategory: 'software-projects',
      },
    ])
    expect(topicContentItems(content).map((item) => item.date)).toEqual([
      '2026-12-01',
      '2026-11-17',
      '2026-11-01',
      '2024-01-01',
    ])
    expect(topicContentCount('css', sources)).toBe(4)
    expect(topicContentCount('web-apis', sources)).toBe(1)
  })

  it('collects all published content for the global feed', () => {
    const items = collectAllContent(sources)

    expect(items.map((item) => item.kind)).toEqual(['article', 'article', 'collection', 'newsletter', 'article'])
    expect(items.some((item) => item.title === 'Drop 2 draft')).toBe(false)
  })
})
