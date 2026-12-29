<template>
  <article class="post-container">
    <GSectionTitle class="mb-24">
      <h1 class="text-2xl sm:text-3xl">Open Source Software Projects</h1>
      <template #subtitle>
        <p>
          Since I started graficos.net, I have been committed to open source. Here you can find a non-thorough list of
          my open source projects, including the source code of this website.
        </p>
        <p>If you want to contribute, please do so!</p>
      </template>
    </GSectionTitle>
    <section>
      <ul class="m-0 flex w-full list-none flex-col p-0">
        <li v-for="project in projects" :key="project.path" class="mb-8">
          <GCard>
            <h2 class="mb-2 flex flex-wrap items-center gap-1 text-2xl font-title">
              <span
                v-if="project.yearCreated"
                class="mt-2 flex-grow-0 flex-shrink basis-0 self-start bg-blue-graphite/15 p-1 font-ibm text-sm leading-tight text-corbeau uppercase dark:bg-blue-graphite dark:text-perfect-white"
              >
                {{ project.yearCreated }}
              </span>
              <NuxtLink
                :to="project.path"
                class="ml-3 flex-grow flex-shrink-0 basis-0 self-start leading-normal no-underline transition-colors"
              >
                {{ project.title }}
              </NuxtLink>
            </h2>
            <p class="overflow-hidden pl-12 leading-loose text-blue-graphite dark:text-perfect-white">
              {{ project.summary }}
            </p>
          </GCard>
        </li>
      </ul>
    </section>
  </article>
</template>

<script lang="ts" setup>
import { GCard } from '@graficos/g-card'
import { GSectionTitle } from '@graficos/g-section-title'
import { buildCollectionPage } from '~/config/jsonld'
import { ogImages } from '~/config/og'

const { APP_URL } = useRuntimeConfig().public
const title = 'Open Source'
const description = 'Open Source projects of graficos.net.'
const ogImage = new URL(ogImages.openSource, APP_URL).href

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogUrl: new URL('/opensource', APP_URL).href,
  ogType: 'website',
  ogImage,
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: ogImage,
  twitterCard: 'summary_large_image',
})

const { data: projects } = await useAsyncData('openSourceList', async () => {
  const list = await queryCollection('openSource')
    .select('path', 'title', 'summary', 'yearCreated')
    .order('yearCreated', 'DESC')
    .all()

  // Always put `graficost-net` at the top of the list
  const graficosNet = list.find((project) => project.path === '/opensource/graficos-net')
  if (graficosNet) {
    list.splice(list.indexOf(graficosNet), 1)
    list.unshift(graficosNet)
  }
  return list
})

useJsonLd(
  'opensource-jsonld',
  computed(() =>
    buildCollectionPage(APP_URL, {
      url: '/opensource',
      name: 'Open Source Software Projects',
      description,
      items: (projects.value ?? []).map((project) => ({
        name: project.title,
        url: project.path,
        description: project.summary,
      })),
    })
  )
)
</script>
