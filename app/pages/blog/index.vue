<template>
  <div class="post-container mx-auto">
    <BaseTextsTheTitle class="mb-24">
      <h1 class="text-2xl sm:text-3xl">{{ title }}</h1>
      <template #subtitle>
        <p class="text-lg text-blue-graphite dark:text-perfect-white/75">
          Where I share my thoughts and experiences about web development, programming, technology, and more.
        </p>
      </template>
    </BaseTextsTheTitle>
    <blog-article-list v-if="posts" :articles="posts" />
  </div>
</template>

<script setup lang="ts">
import type { PostInList } from '~/types'

const title = 'Blog'

useSeoMeta({
  title,
  description: 'Blog - Web development related posts by Paul Melero. Web Engineer located in Spain.',
})

const { data: posts } = await useAsyncData<PostInList[]>('blog', async () => {
  const content = await queryCollection('blog')
    .select('path', 'title', 'lang', 'summary', 'topics', 'date')
    .order('path', 'DESC')
    .all()

  return content as PostInList[]
})
</script>
