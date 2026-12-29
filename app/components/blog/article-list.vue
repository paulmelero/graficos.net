<template>
  <ul class="w-full mb-4 flex flex-col">
    <li v-for="article in articles" :key="article.path">
      <blog-article-card
        :lang="article.lang"
        :title="article.title"
        :url="article.path"
        :extract="article.summary"
        :date="article.date"
        :topics="article.topics"
        class="mb-8"
      />
    </li>
  </ul>
</template>

<script lang="ts" setup>
import type { PostInList } from '~/types'

defineProps<{
  articles: PostInList[]
}>()
</script>
