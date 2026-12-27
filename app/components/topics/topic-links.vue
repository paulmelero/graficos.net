<template>
  <ul v-if="links.length" class="m-0 flex list-none flex-wrap gap-1.5 p-0" aria-label="Topics">
    <li v-for="topic in links" :key="topic.slug">
      <NuxtLink
        :to="`/topics/${topic.slug}`"
        class="inline-block border border-blue-graphite/20 px-2 py-0.5 font-ibm text-xs text-blue-graphite no-underline transition-colors hover:border-lush-aqua hover:text-lush-aqua dark:border-perfect-white/20 dark:text-perfect-white/75 dark:hover:border-often-orange dark:hover:text-often-orange"
      >
        {{ topic.title }}
      </NuxtLink>
    </li>
  </ul>
</template>

<script setup lang="ts">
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
