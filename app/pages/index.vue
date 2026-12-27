<template>
  <div class="space-y-24">
    <section class="hidden sm:block">
      <main-presentation-split-sections-home-jumbo />
    </section>
    <HomeWhatIsGraficosNet />
    <HomeWhoAmI />
    <HomeFeaturedCollections />
    <NewsletterSignup variant="home" />
    <LazyHydrationHomeSkillsAndInterests />
  </div>
</template>

<script lang="ts" setup>
import { buildWebsite } from '~/config/jsonld'

definePageMeta({
  layout: 'full',
})

const { APP_URL } = useRuntimeConfig().public

useHead({
  title: 'Home',
  meta: [
    {
      name: 'description',
      content: 'Paul Melero, Web Engineer.',
    },
  ],
})

useJsonLd('website-jsonld', buildWebsite(APP_URL))

const LazyHydrationHomeSkillsAndInterests = defineLazyHydrationComponent(
  'visible',
  () => import('../components/home/SkillsAndInterests/SkillsAndInterests.vue')
)
</script>
