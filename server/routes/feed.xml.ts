import { defineHandler, useRuntimeConfig } from 'nuxt/server'

import { queryCollection } from '@nuxt/content/server'

import { collectAllContent } from '../../app/config/topics'
import { createRssFeed } from '../utils/rss'

export default defineHandler(async (event) => {
  const config = useRuntimeConfig()
  const appUrl = config.public.APP_URL
  const appName = config.public.APP_NAME

  const [blog, newsletter, collections] = await Promise.all([
    queryCollection(event, 'blog').select('path', 'title', 'summary', 'description', 'date', 'topics').all(),
    queryCollection(event, 'newsletter').select('path', 'title', 'summary', 'date', 'draft', 'topics').all(),
    queryCollection(event, 'collections')
      .select('path', 'title', 'link', 'createdAt', 'description', 'category', 'topics')
      .all(),
  ])

  const xml = createRssFeed({
    appName,
    appUrl,
    title: appName,
    description: `Latest articles, newsletter drops and collections from ${appName}`,
    path: '/feed.xml',
    items: collectAllContent({ blog, newsletter, collections }),
  })

  event.res.headers.set('content-type', 'application/rss+xml; charset=utf-8')
  return xml
})
