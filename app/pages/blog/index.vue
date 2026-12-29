<template>
  <div class="post-container mx-auto">
    <GSectionTitle class="mb-24">
      <h1 class="text-2xl sm:text-3xl">{{ title }}</h1>
      <template #subtitle>
        <p class="text-lg text-blue-graphite dark:text-perfect-white/75">
          Where I share my thoughts and experiences about web development, programming, technology, and more.
        </p>
      </template>
    </GSectionTitle>
    <blog-article-list v-if="posts" :articles="posts" />
  </div>
</template>

<script setup lang="ts">
import { GSectionTitle } from '@graficos/g-section-title'
import type { PostInList } from '~/types'
import { buildBlog } from '~/config/jsonld'
import { ogImages } from '~/config/og'

const { APP_URL } = useRuntimeConfig().public
const title = 'Blog'
const description = 'Blog - Web development related posts by Paul Melero. Web Engineer located in Spain.'
const ogImage = new URL(ogImages.blog, APP_URL).href

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogUrl: new URL('/blog', APP_URL).href,
  ogType: 'website',
  ogImage,
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: ogImage,
  twitterCard: 'summary_large_image',
})

const { data: posts } = await useAsyncData<PostInList[]>('blog', async () => {
  const content = await queryCollection('blog')
    .select('path', 'title', 'lang', 'summary', 'topics', 'date')
    .order('path', 'DESC')
    .all()

  return content as PostInList[]
})

useJsonLd(
  'blog-jsonld',
  computed(() =>
    buildBlog(APP_URL, {
      name: title,
      description,
      posts: (posts.value ?? []).map((post) => ({ url: post.path, title: post.title, date: post.date })),
    })
  )
)
</script>
