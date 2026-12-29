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

const { APP_URL } = useRuntimeConfig().public
const title = 'Blog'
const description = 'Blog - Web development related posts by Paul Melero. Web Engineer located in Spain.'

useSeoMeta({
  title,
  description,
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
