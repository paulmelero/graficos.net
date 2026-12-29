<template>
  <div class="post-container pb-16">
    <GSectionTitle class="mb-12">
      <h1 class="text-2xl sm:text-3xl">Topics</h1>
      <template #subtitle>
        <p>
          Subjects I keep writing about, collecting and linking to. Each topic gathers everything on graficos.net that
          touches it — articles, newsletter drops and collections — and has its own RSS feed.
        </p>
      </template>
    </GSectionTitle>

    <section
      v-for="(group, index) in groups"
      :key="group.slug"
      :class="index > 0 ? 'border-t border-dark-ages pt-12 pb-12 dark:border-perfect-white/20' : 'pb-12'"
    >
      <header class="mb-6">
        <h2 class="text-xl font-title sm:text-2xl">{{ group.label }}</h2>
        <p v-if="group.subline" class="mt-2 text-blue-graphite dark:text-perfect-white/75">
          {{ group.subline }}
        </p>
      </header>
      <ul class="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
        <li v-for="topic in group.topics" :key="topic.slug">
          <GCard class="flex h-full flex-col">
            <h3 class="mb-2 text-xl font-title">
              <NuxtLink :to="`/topics/${topic.slug}`" class="no-underline hover:underline">{{ topic.title }}</NuxtLink>
            </h3>
            <p class="mb-4 text-sm text-blue-graphite dark:text-perfect-white/75">{{ topic.description }}</p>
            <p class="mt-auto mb-0 font-ibm text-xs text-blue-graphite dark:text-perfect-white/75">
              {{ topic.count }} {{ topic.count === 1 ? 'entry' : 'entries' }}
            </p>
          </GCard>
        </li>
      </ul>
    </section>

    <p v-if="!groups.length" class="text-blue-graphite dark:text-perfect-white/75">No topics yet.</p>
  </div>
</template>

<script setup lang="ts">
import { GCard } from '@graficos/g-card'
import { GSectionTitle } from '@graficos/g-section-title'
import { buildCollectionPage } from '~/config/jsonld'
import { ogImages } from '~/config/og'
import { groupTopics, topicContentCount, topicSlugFromPath } from '~/config/topics'

const { APP_URL } = useRuntimeConfig().public

const { data: topics } = await useTopics()
const { data: sources } = await useTopicSources()

const groups = computed(() => {
  const topicItems = topics.value
  const contentSources = sources.value
  if (!topicItems || !contentSources) return []

  const withCounts = topicItems
    .map((topic) => {
      const slug = topicSlugFromPath(topic.path)
      return { ...topic, slug, count: topicContentCount(slug, contentSources) }
    })
    .sort((a, b) => a.title.localeCompare(b.title))

  return groupTopics(withCounts)
})

const title = 'Topics'
const description = 'Browse topics across articles, newsletter drops and collections on graficos.net.'
const ogImage = new URL(ogImages.topics, APP_URL).href

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogUrl: new URL('/topics', APP_URL).href,
  ogType: 'website',
  ogImage,
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: ogImage,
  twitterCard: 'summary_large_image',
})

useCanonicalUrl('/topics')

useJsonLd(
  'topics-jsonld',
  computed(() =>
    buildCollectionPage(APP_URL, {
      url: '/topics',
      name: title,
      description,
      items: groups.value.flatMap((group) =>
        group.topics.map((topic) => ({
          name: topic.title,
          url: `/topics/${topic.slug}`,
          description: topic.description,
        }))
      ),
    })
  )
)
</script>
