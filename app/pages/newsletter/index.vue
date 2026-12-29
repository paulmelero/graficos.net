<template>
  <article class="post-container">
    <GSectionTitle class="mb-24">
      <h1 class="text-2xl sm:text-3xl">GRAFICOZZ (graficos.net's Newsletter)</h1>
      <template #subtitle>
        <p>Curated news in Web development, drops of cool links curated by hand.</p>
      </template>
    </GSectionTitle>

    <div class="article-post font-ibm">
      <p>
        GRAFICOZZ is a newsletter about the web platform. Each Drop collects new entries in the collections, useful
        tools, browser and baseline changes, and the occasional longer thought. When there are enough of them, I send a
        Drop.
      </p>

      <h2>What to expect</h2>
      <ul>
        <li>New entries in the collections</li>
        <li>Links and tools that I found interesting</li>
        <li>Browser platform news, AI-related news</li>
        <li>Random thoughts, sometimes</li>
      </ul>

      <p><strong>How often?</strong> No fixed schedule. Roughly monthly, sometimes less.</p>
    </div>

    <NewsletterSignup variant="page" class="mt-12" />

    <p class="mt-6 text-sm text-blue-graphite dark:text-perfect-white/75">
      I only use your email to send GRAFICOZZ. Read the
      <NuxtLink to="/privacy">privacy policy</NuxtLink>.
    </p>

    <p class="mt-8 font-ibm">
      <NuxtLink to="/newsletter/drops">Read past Drops</NuxtLink>
    </p>
  </article>
</template>

<script lang="ts" setup>
import { GSectionTitle } from '@graficos/g-section-title'
import { buildPeriodical } from '~/config/jsonld'
import { ogImages } from '~/config/og'

const { APP_URL } = useRuntimeConfig().public
const description =
  'GRAFICOZZ is a newsletter about the web platform, collections, and things worth sharing. Each issue is a Drop. No fixed schedule.'
const ogImage = new URL(ogImages.newsletter, APP_URL).href

useSeoMeta({
  title: 'GRAFICOZZ',
  description,
  ogTitle: 'GRAFICOZZ',
  ogDescription: description,
  ogUrl: new URL('/newsletter', APP_URL).href,
  ogType: 'website',
  ogImage,
  twitterTitle: 'GRAFICOZZ',
  twitterDescription: description,
  twitterImage: ogImage,
  twitterCard: 'summary_large_image',
})

useJsonLd('newsletter-jsonld', buildPeriodical(APP_URL, { name: 'GRAFICOZZ', description }))
</script>
