import { Feed } from 'feed'

import type { TopicContentItem, TopicContentKind } from '../../app/config/topics'

const TYPE_LABELS: Record<TopicContentKind, string> = {
  newsletter: 'Newsletter',
  collection: 'Collection',
  article: 'Article',
}

export type RssFeedOptions = {
  appName: string
  appUrl: string
  title: string
  description: string
  path: string
  items: TopicContentItem[]
}

export const createRssFeed = ({ appName, appUrl, title, description, path, items }: RssFeedOptions) => {
  const latestDate = items.reduce((latest, item) => {
    const time = new Date(item.date).getTime()
    return Number.isNaN(time) ? latest : Math.max(latest, time)
  }, 0)

  const feed = new Feed({
    title,
    description,
    id: appUrl,
    link: appUrl,
    language: 'en',
    favicon: `${appUrl}/favicon.ico`,
    updated: latestDate ? new Date(latestDate) : new Date(),
    generator: appName,
    image: `${appUrl}/cover.png`,
    feedLinks: {
      rss: new URL(path, appUrl).href,
    },
    author: {
      name: 'Paul Melero',
    },
  })

  for (const item of items) {
    const url = new URL(item.href, appUrl).href
    const date = new Date(item.date)

    feed.addItem({
      title: item.title,
      id: url,
      guid: url,
      link: url,
      description: item.description,
      date: Number.isNaN(date.getTime()) ? new Date(0) : date,
      author: [{ name: 'Paul Melero' }],
      category: [{ name: TYPE_LABELS[item.kind] }],
    })
  }

  return feed.rss2()
}
