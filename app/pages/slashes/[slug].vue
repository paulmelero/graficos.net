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
definePageMeta({
  layout: 'post',
})

const route = useRoute()

// Page
const { data: page } = await useAsyncData(`slash-${route.path}`, () =>
  queryCollection('slashes').where('path', '=', route.path).first()
)

// Head - SEO
useSeoMeta({
  title: page.value?.title,
  ogTitle: page.value?.title,
  description: page.value?.description,
  ogDescription: page.value?.description,
  ogUrl: route.fullPath,
  ogType: 'article',
  ogSiteName: 'graficos.net',
  twitterTitle: page.value?.title,
})
</script>
