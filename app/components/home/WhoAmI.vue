<template>
  <section class="w-screen min-h-screen flex flex-col relative bg-perfect-white dark:bg-blue-graphite">
    <div class="container pt-24 px-10">
      <GSectionTitle>
        <h2 class="text-2xl sm:text-3xl">Who am I?</h2>
      </GSectionTitle>
    </div>

    <GPatternEdges thickness="1em" class="opacity-20" />
    <div v-if="section" class="container py-24 px-10">
      <div class="sm:grid grid-cols-3 place-items-center flex flex-col-reverse gap-10">
        <ContentRenderer v-if="section" :value="section" class="col-span-2 article-post font-ibm" />
        <div class="media flex justify-center items-start">
          <NuxtImg
            src="/images/sticker.webp"
            alt="colourful explosion around smiling man"
            width="736"
            height="913"
            class="h-auto"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { GPatternEdges } from '@graficos/g-pattern-edges'
import { GSectionTitle } from '@graficos/g-section-title'
const SECTION = 'who-am-i'
const { data: section } = useAsyncData(SECTION, () =>
  queryCollection('homeSections').where('stem', '=', 'homeSections/who-am-i').first()
)
</script>
