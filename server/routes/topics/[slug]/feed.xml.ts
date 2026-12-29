import { createError, defineHandler, getRouterParam, useRuntimeConfig } from 'nuxt/server'

import { queryCollection } from '@nuxt/content/server'

import { collectTopicContent, findTopic, topicContentItems } from '../../../../app/config/topics'
import { createRssFeed } from '../../../utils/rss'

export default defineHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') ?? ''
  const config = useRuntimeConfig()
  const appUrl = config.public.APP_URL
  const appName = config.public.APP_NAME

  const [topics, blog, newsletter, collections] = await Promise.all([
    queryCollection(event, 'topics').select('path', 'title', 'description').all(),
    queryCollection(event, 'blog')
      .where('topics', 'LIKE', `%${slug}%`)
      .select('path', 'title', 'summary', 'description', 'date', 'topics')
      .all(),
    queryCollection(event, 'newsletter')
      .where('topics', 'LIKE', `%${slug}%`)
      .select('path', 'title', 'summary', 'date', 'draft', 'topics')
      .all(),
    queryCollection(event, 'collections')
      .where('topics', 'LIKE', `%${slug}%`)
      .select('path', 'title', 'link', 'createdAt', 'description', 'category', 'topics')
      .all(),
  ])

  const topic = findTopic(topics, slug)
  if (!topic) {
    throw createError({ statusCode: 404, statusMessage: 'Topic not found' })
  }

  const xml = createRssFeed({
    appName,
    appUrl,
    title: `${appName} — ${topic.title}`,
    description: topic.description,
    path: `/topics/${slug}/feed.xml`,
    items: topicContentItems(collectTopicContent(slug, { blog, newsletter, collections })),
  })

  event.res.headers.set('content-type', 'application/rss+xml; charset=utf-8')
  return xml
})
