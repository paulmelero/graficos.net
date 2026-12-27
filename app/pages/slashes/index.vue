<template>
  <article class="post-container">
    <GSectionTitle class="mb-24">
      <h1 class="text-2xl sm:text-3xl">Slash Pages</h1>
      <template #subtitle>
        <p>
          Slash pages list of graficos.net. See
          <GExternalLink has-icon href="https://slashpages.net/">https://slashpages.net/</GExternalLink>.
        </p>
      </template>
    </GSectionTitle>
    <section>
      <ul class="list-disc pl-5">
        <li v-for="article in list" :key="article.path" class="mb-5">
          <NuxtLink :to="article.path" class="text-xl font-semibold">
            {{ article.title }}
          </NuxtLink>
        </li>
      </ul>
    </section>
  </article>
</template>

<script lang="ts" setup>
import { GExternalLink } from '@graficos/g-external-link'
import { GSectionTitle } from '@graficos/g-section-title'
useHead({
  title: 'Slashes',
  meta: [
    {
      name: 'description',
      content: 'Slash pages list of graficos.net.',
    },
  ],
})

const { data: list } = await useAsyncData('slashes', () => queryCollection('slashes').select('path', 'title').all())
</script>
