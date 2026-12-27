<template>
  <section class="w-screen min-h-[50vh] flex flex-col group">
    <div class="container py-4 px-10">
      <GSectionTitle>
        <h2 class="text-2xl sm:text-3xl">What is graficos.net?</h2>
      </GSectionTitle>
    </div>

    <div v-if="section" class="container sm:pt-32 px-10">
      <div class="sm:grid grid-cols-3 place-items-center flex flex-col gap-10">
        <div class="media flex justify-center items-start">
          <GLogo
            label="graficos.net Logo"
            class="block h-[150px] w-full sm:opacity-20 sm:group-hover:opacity-100 transition-opacity duration-300"
          />
        </div>
        <ContentRenderer v-if="section" :value="section" class="col-span-2 article-post font-ibm" />
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { GLogo } from '@graficos/g-logo'
import { GSectionTitle } from '@graficos/g-section-title'
const SECTION = 'what-is-graficos-net'
const { data: section } = useAsyncData(SECTION, () =>
  queryCollection('homeSections').where('stem', '=', 'homeSections/what-is-graficos-net').first()
)
</script>
