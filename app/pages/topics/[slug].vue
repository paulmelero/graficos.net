<template>
  <div v-if="topic" class="post-container pb-16">
    <GSectionTitle class="mb-4">
      <p class="mb-2 font-ibm text-sm text-blue-graphite dark:text-perfect-white/75">Topic</p>
      <h1 class="text-2xl sm:text-3xl">{{ topic.title }}</h1>
      <template #subtitle>
        <p>{{ topic.description }}</p>
      </template>
    </GSectionTitle>
    <BaseTextsTheBreadcrumb class="mb-8" :parent="{ to: '/topics', label: 'Topics' }" :current="topic.title" />

    <div class="mb-10 flex flex-wrap items-center gap-x-6 gap-y-3">
      <GButton :href="feedPath" class="inline-flex items-center gap-2 font-ibm text-sm font-normal no-underline">
        <GIcon name="material-symbols-light:rss-feed-rounded" :size="18" aria-hidden="true" />
        RSS feed
      </GButton>
    </div>

    <div v-if="relatedTopics.length" class="mb-12">
      <h2 class="topic-section-heading mb-3 text-xl sm:text-2xl">
        <NuxtLink to="/topics">Related topics</NuxtLink>
      </h2>
      <TopicsTopicLinks :topics="relatedTopics" />
    </div>

    <div class="space-y-12">
      <section v-if="content.newsletter.length" aria-labelledby="topic-newsletter-heading">
        <h2 id="topic-newsletter-heading" class="topic-section-heading mb-5 text-xl sm:text-2xl">
          <NuxtLink to="/newsletter/drops">Newsletter Drops</NuxtLink>
        </h2>
        <TopicsContentList :items="content.newsletter" />
      </section>

      <section v-if="content.collections.length" aria-labelledby="topic-collections-heading">
        <h2 id="topic-collections-heading" class="topic-section-heading mb-5 text-xl sm:text-2xl">
          <NuxtLink to="/collections">Collections</NuxtLink>
        </h2>
        <TopicsContentList :items="content.collections" />
      </section>

      <section v-if="content.articles.length" aria-labelledby="topic-blog-heading">
        <h2 id="topic-blog-heading" class="topic-section-heading mb-5 text-xl sm:text-2xl">
          <NuxtLink to="/blog">Blog posts</NuxtLink>
        </h2>
        <TopicsContentList :items="content.articles" />
      </section>

      <p v-if="isEmpty" class="text-blue-graphite dark:text-perfect-white/75">
        Nothing tagged with this topic yet. It will fill up as new content is published.
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { GButton } from '@graficos/g-button'
import { GSectionTitle } from '@graficos/g-section-title'
import { buildCollectionPage } from '~/config/jsonld'
import { ogImages } from '~/config/og'
import { findTopic, topicContentItems, topicSlugFromPath } from '~/config/topics'

const route = useRoute()
const slug = computed(() => String(route.params.slug))

const { APP_URL, APP_NAME } = useRuntimeConfig().public

const { data: topics } = await useTopics()

const topic = computed(() => (topics.value ? findTopic(topics.value, slug.value) : undefined))

if (!topic.value) {
  throw createError({ statusCode: 404, statusMessage: 'Topic not found' })
}

const topicData = topic.value
const { data: topicContent } = await useTopicContent(slug.value)
const content = computed(() => topicContent.value ?? { newsletter: [], collections: [], articles: [] })
const isEmpty = computed(
  () => !content.value.newsletter.length && !content.value.collections.length && !content.value.articles.length
)
const relatedTopics = computed(() =>
  (topicData.related ?? []).filter((related) => (topics.value ? Boolean(findTopic(topics.value, related)) : false))
)

const feedPath = `/topics/${slug.value}/feed.xml`
const title = `${topicData.title} - Topics`
const ogUrl = new URL(route.path, APP_URL).href
const ogImage = new URL(ogImages.topic(slug.value), APP_URL).href

useSeoMeta({
  title,
  description: topicData.description,
  ogTitle: title,
  ogDescription: topicData.description,
  ogUrl,
  ogType: 'website',
  ogSiteName: APP_NAME,
  ogImage,
  twitterTitle: title,
  twitterDescription: topicData.description,
  twitterImage: ogImage,
  twitterCard: 'summary_large_image',
})

useCanonicalUrl(route.path)

useJsonLd(
  'topic-jsonld',
  computed(() =>
    buildCollectionPage(APP_URL, {
      url: route.path,
      name: topicData.title,
      description: topicData.description,
      about: {
        '@type': 'DefinedTerm',
        name: topicData.title,
        description: topicData.description,
        url: ogUrl,
      },
      items: topicContentItems(content.value).map((item) => ({
        name: item.title,
        url: item.href,
        description: item.description,
      })),
    })
  )
)

useHead({
  link: [
    {
      rel: 'alternate',
      type: 'application/rss+xml',
      title: `Graficos.net — ${topicData.title}`,
      href: feedPath,
    },
  ],
})
</script>

<style scoped>
.topic-section-heading {
  font-family: var(--font-ibm);
  font-weight: 600;
  color: var(--palette-lush-aqua);
}

.dark .topic-section-heading {
  color: var(--palette-often-orange);
}

.topic-section-heading :deep(a) {
  color: inherit;
  font-weight: inherit;
  text-decoration: none;
}

.topic-section-heading :deep(a:hover) {
  text-decoration: underline;
}

.topic-section-heading :deep(a::before) {
  content: '## ';
  color: var(--palette-blue-graphite);
}

.dark .topic-section-heading :deep(a::before) {
  color: color-mix(in oklab, var(--palette-perfect-white) 75%, transparent);
}
</style>
