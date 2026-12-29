<template>
  <div :key="tag" class="post-container mx-auto">
    <GSectionTitle class="mb-24">
      <h1 class="text-2xl sm:text-3xl">Blog posts on <span class="capitalize">"{{ tag }}"</span></h1>
    </GSectionTitle>
    <section class="sm:flex sm:justify-between">
      <blog-article-list v-if="posts" :articles="posts" />
      <aside class="sm:mt-0 mt-6 sm:ml-6 sm:sticky h-max sm:top-24 sm:max-w-56">
        <blog-tag-cloud section-title="Related Tags" :tags="tags" class="mb-8" />
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import { GSectionTitle } from '@graficos/g-section-title'
import { buildCollectionPage } from '~/config/jsonld'
import { ogImages } from '~/config/og'

const route = useRoute()
const { APP_URL } = useRuntimeConfig().public
const tag = computed(() => route.params.tag as string)
const title = `Blog posts on "${tag.value}"`
const description = `Blog posts on "${tag.value}" by Paul Melero. Web Engineer located in Spain.`
const ogImage = new URL(ogImages.blogTag(tag.value), APP_URL).href

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogUrl: route.fullPath,
  ogType: 'article',
  ogImage,
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: ogImage,
  twitterCard: 'summary_large_image',
})

const { allTags } = useBlogTags()

const { data: posts } = await useAsyncData(`posts-${tag.value}`, () => {
  return queryCollection('blog')
    .select('path', 'title', 'lang', 'summary', 'tags', 'topics')
    .where('tags', 'LIKE', `%${tag.value}%`)
    .all()
    .then((res) => {
      return res.filter((post) => {
        return (post.tags || []).map((s) => s.toLowerCase()).includes(tag.value.toLowerCase())
      })
    })
})

useJsonLd(
  'blog-tag-jsonld',
  computed(() =>
    buildCollectionPage(APP_URL, {
      url: route.path,
      name: `Blog posts on "${tag.value}"`,
      description: `Blog posts on "${tag.value}" by Paul Melero. Web Engineer located in Spain.`,
      items: (posts.value ?? []).map((post) => ({
        name: post.title,
        url: post.path,
        description: post.summary,
      })),
    })
  )
)

const tags = computed(() => {
  if (!posts.value) return {}
  // Get all unique tags from the filtered posts
  const relatedTagNames = new Set<string>()
  posts.value.forEach((post) => {
    ;(post.tags || []).forEach((t) => relatedTagNames.add(t.toLowerCase()))
  })

  // Build a tag record using the GLOBAL counts for these related tags
  const relatedTags: Record<string, number> = {}
  relatedTagNames.forEach((tagName) => {
    relatedTags[tagName] = allTags.value[tagName] || 0
  })

  return relatedTags
})
</script>
