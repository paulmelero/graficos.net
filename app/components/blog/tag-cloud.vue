<template>
  <GCard as="div">
    <h3 class="font-ibm dark:font-thin mb-4">{{ sectionTitle }}</h3>
    <div v-if="Object.keys(tags).length">
      <ul class="flex gap-2 flex-wrap mb-4">
        <li v-for="(tag, i) in visibleTags" :key="i">
          <blog-tag-media :name="tag" :size="tags[tag] || 1" class="capitalize" />
        </li>
      </ul>

      <div
        v-if="hasMoreTags"
        :id="`tags-accordion-${sectionTitle.replace(/\s+/g, '-').toLowerCase()}`"
        class="overflow-hidden transition-all duration-300 ease-in-out"
        :style="expandedStyle"
        :aria-hidden="!isExpanded"
      >
        <ul class="flex gap-2 flex-wrap pb-4">
          <li v-for="(tag, i) in hiddenTags" :key="i">
            <blog-tag-media :name="tag" :size="tags[tag] || 1" class="capitalize" />
          </li>
        </ul>
      </div>

      <button
        v-if="hasMoreTags"
        class="text-sm font-ibm dark:font-thin text-blue-graphite dark:text-perfect-white/75 hover:underline flex items-center gap-1 focus:outline-hidden focus:ring-2 focus:ring-lush-aqua dark:focus:ring-often-orange rounded !px-1"
        :aria-expanded="isExpanded"
        :aria-controls="`tags-accordion-${sectionTitle.replace(/\s+/g, '-').toLowerCase()}`"
        @click="isExpanded = !isExpanded"
      >
        {{ isExpanded ? 'Show less' : `Show ${hiddenTags.length} more tags` }}
        <span class="transition-transform duration-300" :class="{ 'rotate-180': isExpanded }" aria-hidden="true"
          >↓</span
        >
      </button>
    </div>
    <p v-else class="text-sm text-blue-graphite dark:text-perfect-white">No tags found</p>
    <p v-if="!shouldHide" class="text-sm font-ibm dark:font-thin">
      Go back to <nuxt-link to="/blog" class="text-lush-aqua dark:text-often-orange">the blog</nuxt-link> to see all
      posts.
    </p>
  </GCard>
</template>

<script lang="ts" setup>
import { GCard } from '@graficos/g-card'

const props = withDefaults(
  defineProps<{
    tags: Record<string, number>
    sectionTitle?: string
    shouldHide?: boolean
  }>(),
  {
    sectionTitle: 'Tags',
    shouldHide: false,
  }
)

const sortedTags = computed(() => {
  const tags = props.tags || {}
  return Object.keys(tags).sort((a, b) => (tags[b] || 0) - (tags[a] || 0))
})

const isExpanded = ref(false)
const visibleTags = computed(() => sortedTags.value.slice(0, 10))
const hiddenTags = computed(() => sortedTags.value.slice(10))
const hasMoreTags = computed(() => hiddenTags.value.length > 0)

const expandedStyle = computed(() => ({
  maxHeight: isExpanded.value ? '1000px' : '0px',
  opacity: isExpanded.value ? '1' : '0',
}))
</script>
