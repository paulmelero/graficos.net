import type { BlogCollectionItem, CollectionsCollectionItem, TopicsCollectionItem } from '@nuxt/content'

export type Post = Pick<
  BlogCollectionItem,
  'title' | 'summary' | 'description' | 'tags' | 'topics' | 'lang' | 'date' | 'thumbnail' | 'body'
>

export type PostInList = Pick<BlogCollectionItem, 'path' | 'title' | 'summary' | 'tags' | 'topics' | 'lang' | 'date'>

export type CollectionInList = Pick<
  CollectionsCollectionItem,
  'path' | 'title' | 'link' | 'createdAt' | 'description' | 'category' | 'featured' | 'topics'
>

export type TopicInList = Pick<TopicsCollectionItem, 'path' | 'title' | 'description' | 'group' | 'related'>
