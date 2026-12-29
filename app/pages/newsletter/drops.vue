<template>
  <div class="post-container mx-auto">
    <GSectionTitle class="mb-24">
      <h1 class="text-2xl sm:text-3xl">Drops</h1>
      <template #subtitle>
        <p class="text-lg text-blue-graphite dark:text-perfect-white/75">Every GRAFICOZZ Drop, newest first.</p>
      </template>
    </GSectionTitle>

    <blog-article-list v-if="drops?.length" :articles="drops" />
    <p v-else class="font-ibm">No Drops yet.</p>

    <p class="mt-10 font-ibm">
      <NuxtLink to="/newsletter">Get the next Drop by email</NuxtLink>
    </p>
  </div>
</template>

<script setup lang="ts">
import { GSectionTitle } from '@graficos/g-section-title'
import type { PostInList } from '~/types'
import { buildCollectionPage } from '~/config/jsonld'
import { ogImages } from '~/config/og'

const { APP_URL } = useRuntimeConfig().public
const description = 'Every GRAFICOZZ Drop, newest first.'
const ogImage = new URL(ogImages.newsletterDrops, APP_URL).href

const { data: drops } = await useAsyncData<PostInList[]>('newsletter-drops', async () => {
  const content = await queryCollection('newsletter')
    .select('path', 'title', 'summary', 'date', 'draft')
    .order('date', 'DESC')
    .all()

  return content
    .filter((drop) => !drop.draft)
    .map((drop) => ({
      path: drop.path,
      title: drop.title,
      summary: drop.summary,
      tags: [],
      lang: '',
      date: drop.date,
    }))
})

useSeoMeta({
  title: 'Drops',
  description,
  ogTitle: 'Drops',
  ogDescription: description,
  ogUrl: new URL('/newsletter/drops', APP_URL).href,
  ogType: 'website',
  ogImage,
  twitterTitle: 'Drops',
  twitterDescription: description,
  twitterImage: ogImage,
  twitterCard: 'summary_large_image',
})

useJsonLd(
  'newsletter-drops-jsonld',
  computed(() =>
    buildCollectionPage(APP_URL, {
      url: '/newsletter/drops',
      name: 'Drops',
      description: 'Every GRAFICOZZ Drop, newest first.',
      items: (drops.value ?? []).map((drop) => ({
        name: drop.title,
        url: drop.path,
        description: drop.summary,
      })),
    })
  )
)
</script>
