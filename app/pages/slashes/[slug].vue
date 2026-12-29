<template>
  <section class="post-container mx-auto py-10">
    <GSectionTitle v-if="page" class="mb-6">
      <h1 class="text-2xl sm:text-3xl">{{ page.title }}</h1>
    </GSectionTitle>
    <BaseTextsTheBreadcrumb
      v-if="page"
      class="mb-12"
      :parent="{ to: '/slashes', label: 'Slash Pages' }"
      :current="page.title"
    />
    <article class="article-post">
      <div v-if="page">
        <ContentRenderer :value="page" class="py-10" />
      </div>
    </article>
  </section>
</template>

<script lang="ts" setup>
import { GSectionTitle } from '@graficos/g-section-title'
import { ogImages } from '~/config/og'
definePageMeta({
  layout: 'post',
})

const route = useRoute()
const { APP_URL } = useRuntimeConfig().public

// Page
const { data: page } = await useAsyncData(`slash-${route.path}`, () =>
  queryCollection('slashes').where('path', '=', route.path).first()
)

const description = page.value?.description || 'Slash page of graficos.net.'
const ogImage = new URL(ogImages.slash(String(route.params.slug)), APP_URL).href

// Head - SEO
useSeoMeta({
  title: page.value?.title,
  ogTitle: page.value?.title,
  description,
  ogDescription: description,
  ogUrl: route.fullPath,
  ogType: 'article',
  ogSiteName: 'graficos.net',
  ogImage,
  twitterTitle: page.value?.title,
  twitterDescription: description,
  twitterImage: ogImage,
  twitterCard: 'summary_large_image',
})
</script>
