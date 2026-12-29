<template>
  <span class="inline-flex flex-wrap items-center gap-1 text-sm">
    <GTag
      v-if="name"
      :href="`/blog/tag/${name.toLowerCase()}`"
      :link-component="NuxtLink"
      class="border-0 px-0 py-0 text-sm text-lush-aqua no-underline hover:underline dark:text-often-orange"
      >{{ name }}</GTag
    >&nbsp;<span class="text-blue-graphite dark:text-perfect-white/75 font-bold leading-tight text-sm">{{ size }}</span>
  </span>
</template>

<script lang="ts" setup>
import { NuxtLink } from '#components'
import { GTag } from '@graficos/g-tag'

defineProps<{
  name: string
  size: number
}>()
</script>
