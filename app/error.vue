<template>
  <div class="flex flex-col content-around min-h-screen relative">
    <section>
      <div class="flex flex-col items-center py-4">
        <h1 v-if="error?.statusCode === 404" class="text-4xl mb-3 text-lush-aqua dark:text-often-orange">
          Page not found
        </h1>
        <h1 v-else class="text-4xl mb-3 text-lush-aqua dark:text-often-orange">
          Error {{ error?.statusCode }} found...
        </h1>
        <nuxt-link to="/" class="text-lush-aqua dark:text-perfect-white">Go to home</nuxt-link>
      </div>
    </section>
  </div>
</template>

<script lang="ts" setup>
import type { NuxtError } from '#app'

defineProps({
  error: Object as () => NuxtError,
})
</script>
