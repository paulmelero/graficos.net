<template>
  <span class="inline-flex flex-wrap items-center gap-1 text-sm">
    <nuxt-link
      v-if="name"
      :to="`/blog/tag/${name.toLowerCase()}`"
      class="no-underline hover:underline text-lush-aqua dark:text-often-orange"
    >
      {{ name }} </nuxt-link
    >&nbsp;<span class="text-blue-graphite dark:text-perfect-white/75 font-bold leading-tight text-sm">{{ size }}</span>
  </span>
</template>

<script lang="ts" setup>
defineProps<{
  name: string
  size: number
}>()
</script>
