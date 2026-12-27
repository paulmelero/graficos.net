<template>
  <GCard
    class="group relative flex h-full flex-col focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lush-aqua dark:focus-within:outline-often-orange"
  >
    <header v-if="!minimalInfo" class="mb-1">
      <GTag variant="solid" class="mb-4">
        {{ categoryLabel }}
      </GTag>
    </header>
    <h3 class="mb-2 flex items-start gap-2 text-2xl font-title">
      <img
        v-if="faviconUrl && showFavicon"
        :src="faviconUrl"
        alt=""
        width="20"
        height="20"
        loading="lazy"
        decoding="async"
        referrerpolicy="no-referrer"
        class="mt-1 h-5 w-5 shrink-0 rounded-sm"
        @error="showFavicon = false"
      />
      <GExternalLink
        :href="item.link"
        has-icon
        class="no-underline [text-box-trim:trim-both]"
        :class="{
          'card-link group-hover:underline focus-visible:outline-hidden': fullLink,
        }"
      >
        {{ item.title }}
        <span class="sr-only">(opens in a new tab)</span>
      </GExternalLink>
    </h3>
    <MDC
      :value="item.description"
      class="collection-description mb-4 text-sm text-blue-graphite dark:text-perfect-white/75"
    />
    <div v-if="item.topics?.length" class="mb-3">
      <TopicsTopicLinks :topics="item.topics" />
    </div>
    <footer class="mt-auto pt-2 font-ibm text-xs text-blue-graphite dark:text-perfect-white/75">
      <GTime :date="item.createdAt" />
    </footer>
  </GCard>
</template>

<script setup lang="ts">
import { GCard } from '@graficos/g-card'
import { GExternalLink } from '@graficos/g-external-link'
import { GTag } from '@graficos/g-tag'
import { GTime } from '@graficos/g-time'

import type { CollectionInList } from '~/types'
import { collectionCategoryLabel } from '../../config/collections'

const props = defineProps<{ item: CollectionInList; fullLink?: boolean; minimalInfo?: boolean }>()

const categoryLabel = computed(() => collectionCategoryLabel(props.item.category))
const showFavicon = ref(true)
const faviconUrl = computed(() => {
  try {
    return `https://icons.duckduckgo.com/ip3/${new URL(props.item.link).hostname}.ico`
  } catch {
    return null
  }
})
</script>

<style scoped>
.card-link::after {
  content: '';
  position: absolute;
  inset: 0;
}

.collection-description :deep(p:last-child) {
  margin-bottom: 0;
}

.collection-description :deep(a) {
  position: relative;
  z-index: 1;
  color: var(--palette-lush-aqua);
}

.dark .collection-description :deep(a) {
  color: var(--palette-often-orange);
}
</style>
