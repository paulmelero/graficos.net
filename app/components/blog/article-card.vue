<template>
  <GCard>
    <h2 class="text-2xl font-title flex mb-2 flex-row flex-wrap gap-1 items-center">
      <span
        v-if="lang"
        class="font-title mt-2 bg-blue-graphite/15 p-1 text-sm leading-tight text-corbeau flex-grow-0 flex-shrink basis-0 self-start uppercase dark:bg-blue-graphite dark:text-perfect-white"
        :title="language"
        :aria-label="language"
        >{{ lang }}</span
      >
      <nuxt-link
        :to="url"
        class="ml-3 no-underline transition-colors leading-normal flex-grow flex-shrink-0 basis-0 self-start"
        >{{ title }}</nuxt-link
      >
    </h2>
    <GTime
      :date="date"
      class="text-blue-graphite dark:text-perfect-white/75 font-bold leading-tight text-sm pl-12 mb-4 block"
    />
    <!-- eslint-disable-next-line vue/no-v-html -->
    <p class="text-blue-graphite dark:text-perfect-white overflow-hidden leading-loose pl-12" v-html="extract" />
    <div v-if="topics.length" class="pl-12">
      <TopicsTopicLinks :topics="topics" />
    </div>
  </GCard>
</template>

<script setup lang="ts">
import { GCard } from '@graficos/g-card'
import { GTime } from '@graficos/g-time'

const props = withDefaults(
  defineProps<{
    url?: string
    title?: string
    extract?: string
    lang?: string
    date?: string
    topics?: string[]
  }>(),
  {
    url: '',
    title: '',
    extract: '',
    lang: 'EN',
    date: '',
    topics: () => [],
  }
)

const language = computed(() => (props.lang.toLowerCase() === 'en' ? 'English' : 'Spanish'))
</script>
