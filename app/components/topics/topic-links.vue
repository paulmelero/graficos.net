<template>
  <ul v-if="links.length" class="m-0 flex list-none flex-wrap gap-1.5 p-0" aria-label="Topics">
    <li v-for="topic in links" :key="topic.slug">
      <GTag :href="`/topics/${topic.slug}`" :link-component="NuxtLink">
        {{ topic.title }}
      </GTag>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { GTag } from '@graficos/g-tag'
import { findTopic } from '~/config/topics'

const props = defineProps<{ topics?: string[] }>()

const { data: allTopics } = useTopics()

const links = computed(() => {
  const slugs = [...new Set(props.topics ?? [])]
  return slugs.map((slug) => {
    const topic = allTopics.value ? findTopic(allTopics.value, slug) : undefined
    return { slug, title: topic?.title ?? slug.replaceAll('-', ' ') }
  })
})
</script>
