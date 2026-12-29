import type { CollectionCategory } from './collections'

export const topicGroupSlugs = ['web-development', 'infrastructure', 'design-creativity', 'open-web'] as const

export type TopicGroupSlug = (typeof topicGroupSlugs)[number]

export type TopicGroupConfig = {
  slug: TopicGroupSlug
  label: string
  subline?: string
}

export const topicGroups: ReadonlyArray<TopicGroupConfig> = [
  {
    slug: 'web-development',
    label: 'Web development',
    subline: 'The web platform, the tools around it and what I learn building with them.',
  },
  {
    slug: 'infrastructure',
    label: 'Infrastructure and computing',
    subline: 'What runs underneath: browsers, servers, containers and models.',
  },
  {
    slug: 'design-creativity',
    label: 'Design and creativity',
    subline: 'Type, motion and code used as a medium.',
  },
  {
    slug: 'open-web',
    label: 'Open web',
    subline: 'Independent publishing, openness, privacy and the long view.',
  },
]

export const isTopicGroup = (value: string): value is TopicGroupSlug =>
  (topicGroupSlugs as readonly string[]).includes(value)

export type TopicGroup<T> = {
  slug: TopicGroupSlug | 'other'
  label: string
  subline?: string
  topics: T[]
}

export const groupTopics = <T extends { group?: string }>(items: T[]): TopicGroup<T>[] => {
  const groups: TopicGroup<T>[] = topicGroups
    .map((group) => ({ ...group, topics: items.filter((item) => item.group === group.slug) }))
    .filter((group) => group.topics.length > 0)

  const other = items.filter((item) => !item.group || !isTopicGroup(item.group))
  if (other.length) {
    groups.push({ slug: 'other', label: 'More topics', topics: other })
  }

  return groups
}

export const topicSlugFromPath = (path: string) => path.replace(/\/+$/, '').split('/').pop() ?? ''

export const findTopic = <T extends { path: string }>(topics: readonly T[], slug: string) =>
  topics.find((topic) => topicSlugFromPath(topic.path) === slug)

export const findInvalidTopicReferences = (references: readonly string[], knownSlugs: Iterable<string>) => {
  const known = new Set(knownSlugs)
  return [...new Set(references)].filter((slug) => !known.has(slug))
}

export type TopicContentSource = {
  blog: ReadonlyArray<{
    path: string
    title: string
    summary?: string
    description?: string
    date?: string
    topics?: string[]
  }>
  newsletter: ReadonlyArray<{
    path: string
    title: string
    summary?: string
    date?: string
    draft?: boolean
    topics?: string[]
  }>
  collections: ReadonlyArray<{
    path: string
    title: string
    link: string
    createdAt: string
    description?: string
    category?: CollectionCategory
    topics?: string[]
  }>
}

export type TopicContentKind = 'newsletter' | 'collection' | 'article'

export type TopicContentItem = {
  kind: TopicContentKind
  title: string
  href: string
  date: string
  description: string
  collectionCategory?: CollectionCategory
}

export type TopicContent = {
  newsletter: TopicContentItem[]
  collections: TopicContentItem[]
  articles: TopicContentItem[]
}

const dateValue = (date?: string) => {
  if (!date) return 0
  const value = new Date(date).getTime()
  return Number.isNaN(value) ? 0 : value
}

const byDateDesc = (a: { date?: string }, b: { date?: string }) => dateValue(b.date) - dateValue(a.date)

const matchesTopic = (item: { topics?: string[] }, slug: string) => (item.topics ?? []).includes(slug)

const toNewsletterItem = (item: TopicContentSource['newsletter'][number]): TopicContentItem => ({
  kind: 'newsletter',
  title: item.title,
  href: item.path,
  date: item.date ?? '',
  description: item.summary ?? '',
})

const toCollectionItem = (item: TopicContentSource['collections'][number]): TopicContentItem => ({
  kind: 'collection',
  title: item.title,
  href: item.link,
  date: item.createdAt,
  description: item.description ?? '',
  collectionCategory: item.category,
})

const toArticleItem = (item: TopicContentSource['blog'][number]): TopicContentItem => ({
  kind: 'article',
  title: item.title,
  href: item.path,
  date: item.date ?? '',
  description: item.summary || item.description || '',
})

export const collectTopicContent = (slug: string, sources: TopicContentSource): TopicContent => ({
  newsletter: sources.newsletter
    .filter((item) => !item.draft && matchesTopic(item, slug))
    .map(toNewsletterItem)
    .sort(byDateDesc),
  collections: sources.collections
    .filter((item) => matchesTopic(item, slug))
    .map(toCollectionItem)
    .sort(byDateDesc),
  articles: sources.blog
    .filter((item) => matchesTopic(item, slug))
    .map(toArticleItem)
    .sort(byDateDesc),
})

export const topicContentItems = (content: TopicContent): TopicContentItem[] =>
  [...content.newsletter, ...content.collections, ...content.articles].sort(byDateDesc)

export const collectAllContent = (sources: TopicContentSource): TopicContentItem[] =>
  [
    ...sources.newsletter.filter((item) => !item.draft).map(toNewsletterItem),
    ...sources.collections.map(toCollectionItem),
    ...sources.blog.map(toArticleItem),
  ].sort(byDateDesc)

export const topicContentCount = (slug: string, sources: TopicContentSource) =>
  topicContentItems(collectTopicContent(slug, sources)).length
