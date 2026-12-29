<template>
  <section class="post-container mx-auto py-10">
    <GSectionTitle v-if="page" class="mb-6">
      <h1 class="text-2xl sm:text-3xl">{{ page.title }}</h1>
    </GSectionTitle>
    <BaseTextsTheBreadcrumb
      v-if="page"
      class="mb-12"
      :parent="{ to: '/opensource', label: 'Open Source' }"
      :current="page.title"
    />
    <table v-if="page" class="mt-4 mb-6 border-collapse w-full table-fixed">
      <tbody>
        <tr>
          <td class="pr-2">Created:</td>
          <td>{{ page.yearCreated }}</td>
        </tr>
        <tr v-if="page.url">
          <td class="pr-2">Website:</td>
          <td>
            <GExternalLink :href="page.url" has-icon>{{ page.url }}</GExternalLink>
          </td>
        </tr>
        <tr v-if="page.repositoryUrl">
          <td class="pr-2">Repository:</td>
          <td>
            <GExternalLink :href="page.repositoryUrl" has-icon>{{ page.repositoryUrl }}</GExternalLink>
          </td>
        </tr>
      </tbody>
    </table>
    <article class="article-post">
      <div v-if="page" class="sm:text-lg">
        <ContentRenderer :value="page" class="py-10" />
      </div>
    </article>
  </section>
</template>

<script lang="ts" setup>
import { GExternalLink } from '@graficos/g-external-link'
import { GSectionTitle } from '@graficos/g-section-title'
import { buildSoftwareSourceCode } from '~/config/jsonld'
import { ogImages } from '~/config/og'

definePageMeta({
  layout: 'post',
})

const route = useRoute()
const { APP_URL } = useRuntimeConfig().public
const ogImage = new URL(ogImages.openSourceProject(String(route.params.slug)), APP_URL).href

const { data: page } = await useAsyncData(`opensource-${route.path}`, () =>
  queryCollection('openSource').where('path', '=', route.path).first()
)

useJsonLd(
  'software-source-code-jsonld',
  computed(() => {
    const current = page.value
    if (!current) return {}
    return buildSoftwareSourceCode(APP_URL, {
      pageUrl: route.path,
      name: current.title,
      description: current.description || current.summary,
      url: current.url,
      repositoryUrl: current.repositoryUrl,
      license: current.license,
      keywords: current.tags,
    })
  })
)

useSeoMeta({
  title: page.value?.title,
  ogTitle: page.value?.title,
  ogUrl: route.fullPath,
  ogType: 'article',
  description: page.value?.description,
  ogDescription: page.value?.description,
  ogSiteName: 'graficos.net',
  ogImage,
  twitterTitle: page.value?.title,
  twitterDescription: page.value?.description,
  twitterImage: ogImage,
  twitterCard: 'summary_large_image',
})
</script>

<style scoped>
@reference '../../assets/css/main.css';

table,
th,
td {
  @apply border border-blue-graphite dark:border-dark-ages;
}

table td {
  @apply px-2 py-2 overflow-scroll;
}

table td:first-child {
  @apply font-semibold w-auto md:max-w-[30%];
}
</style>
