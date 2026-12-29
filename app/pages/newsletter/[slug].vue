<template>
  <section v-if="drop" class="post-container mx-auto py-10">
    <GSectionTitle class="mb-6">
      <h1 class="text-2xl sm:text-3xl">{{ drop.title }}</h1>
      <template #subtitle>
        <p>{{ drop.summary }}</p>
      </template>
    </GSectionTitle>
    <BaseTextsTheBreadcrumb class="mb-8" :parent="{ to: '/newsletter/drops', label: 'Drops' }" :current="drop.title" />

    <p class="font-ibm text-sm text-blue-graphite dark:text-perfect-white/75">
      <BlogArticleDate :date="drop.date" />
    </p>

    <article class="article-post">
      <div class="article-post font-ibm">
        <ContentRenderer :value="drop" class="py-10" />
      </div>

      <NewsletterSignup variant="post" />

      <p class="mt-8 font-ibm">
        <NuxtLink to="/newsletter/drops">All Drops</NuxtLink>
      </p>
    </article>
  </section>
</template>

<script lang="ts" setup>
import { GSectionTitle } from '@graficos/g-section-title'
import { buildNewsletterArticle } from '~/config/jsonld'
import { ogImages } from '~/config/og'

definePageMeta({
  layout: 'post',
})

const route = useRoute()

const { data: drop } = await useAsyncData(
  `newsletter-${route.path}`,
  () => {
    return queryCollection('newsletter')
      .where('path', '=', route.path)
      .select('title', 'summary', 'date', 'draft', 'body')
      .first()
  },
  {
    getCachedData(key, nuxtApp) {
      return nuxtApp.isHydrating ? nuxtApp.payload.data[key] : nuxtApp.static.data[key]
    },
  }
)

if (!drop.value || drop.value.draft) {
  throw createError({ statusCode: 404, statusMessage: 'Drop not found' })
}

const dropData = drop.value
const { APP_NAME, APP_URL } = useRuntimeConfig().public
const ogUrl = new URL(route.fullPath, APP_URL).href
const socialImagePath = ogImages.newsletterDrop(String(route.params.slug))
const socialImageUrl = new URL(socialImagePath, APP_URL).href

useSeoMeta({
  title: dropData.title,
  ogTitle: dropData.title,
  ogUrl,
  ogType: 'article',
  description: dropData.summary,
  ogDescription: dropData.summary,
  ...(dropData.date && { publishedTime: dropData.date }),
  ogSiteName: APP_NAME,
  ogImage: socialImageUrl,
  twitterTitle: dropData.title,
  twitterDescription: dropData.summary,
  twitterImage: socialImageUrl,
  twitterCard: 'summary_large_image',
})

useCanonicalUrl(route.fullPath)

useJsonLd(
  'newsletter-article-jsonld',
  buildNewsletterArticle(APP_URL, {
    url: route.path,
    title: dropData.title,
    description: dropData.summary,
    image: socialImagePath,
    datePublished: dropData.date,
  })
)
</script>
