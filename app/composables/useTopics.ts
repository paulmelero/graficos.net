import type { TopicInList } from '~/types'
import type { TopicContent, TopicContentSource } from '~/config/topics'
import { collectTopicContent } from '~/config/topics'

export const useTopics = () =>
  useAsyncData<TopicInList[]>('topics', async () => {
    const items = await queryCollection('topics')
      .select('path', 'title', 'description', 'group', 'related')
      .order('path', 'ASC')
      .all()

    return items as TopicInList[]
  })

export const useTopicSources = () =>
  useAsyncData<TopicContentSource>('topic-sources', async () => {
    const [blog, newsletter, collections] = await Promise.all([
      queryCollection('blog').select('path', 'title', 'summary', 'description', 'date', 'topics').all(),
      queryCollection('newsletter').select('path', 'title', 'summary', 'date', 'draft', 'topics').all(),
      queryCollection('collections')
        .select('path', 'title', 'link', 'createdAt', 'description', 'category', 'topics')
        .all(),
    ])

    return { blog, newsletter, collections } as TopicContentSource
  })

export const useTopicContent = (slug: string) =>
  useAsyncData<TopicContent>(`topic-content-${slug}`, async () => {
    const [blog, newsletter, collections] = await Promise.all([
      queryCollection('blog')
        .where('topics', 'LIKE', `%${slug}%`)
        .select('path', 'title', 'summary', 'description', 'date', 'topics')
        .all(),
      queryCollection('newsletter')
        .where('topics', 'LIKE', `%${slug}%`)
        .select('path', 'title', 'summary', 'date', 'draft', 'topics')
        .all(),
      queryCollection('collections')
        .where('topics', 'LIKE', `%${slug}%`)
        .select('path', 'title', 'link', 'createdAt', 'description', 'category', 'topics')
        .all(),
    ])

    return collectTopicContent(slug, { blog, newsletter, collections } as TopicContentSource)
  })
