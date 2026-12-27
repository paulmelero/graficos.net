<template>
  <ul class="m-0 list-none divide-y divide-dark-ages/40 p-0 dark:divide-perfect-white/15">
    <li v-for="item in items" :key="item.href" class="py-5 first:pt-0 last:pb-0">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h3 class="m-0 text-lg font-title sm:text-xl">
          <GExternalLink
            v-if="item.kind === 'collection'"
            :href="item.href"
            has-icon
            class="no-underline hover:underline"
          >
            {{ item.title }}<span class="sr-only"> (opens in a new tab)</span>
          </GExternalLink>
          <NuxtLink v-else :to="item.href" class="no-underline hover:underline">{{ item.title }}</NuxtLink>
        </h3>
        <GTag v-if="item.collectionCategory" variant="solid">
          {{ collectionCategoryLabel(item.collectionCategory) }}
        </GTag>
      </div>
      <p class="mt-1 mb-0 font-ibm text-xs text-blue-graphite dark:text-perfect-white/75">
        <GTime :date="item.date" />
      </p>
      <MDC
        v-if="item.description"
        :value="item.description"
        class="topic-description mt-2 text-sm text-blue-graphite sm:text-base dark:text-perfect-white"
      />
    </li>
  </ul>
</template>

<script setup lang="ts">
import { GExternalLink } from '@graficos/g-external-link'
import { GTag } from '@graficos/g-tag'
import { GTime } from '@graficos/g-time'

import type { TopicContentItem } from '~/config/topics'
import { collectionCategoryLabel } from '~/config/collections'

defineProps<{ items: TopicContentItem[] }>()
</script>

<style scoped>
.topic-description :deep(p:last-child) {
  margin-bottom: 0;
}
</style>
