<template>
  <div class="post-container">
    <GSectionTitle class="mb-24">
      <h1 class="text-2xl sm:text-3xl">{{ title }}</h1>

      <template #subtitle>
        <p class="text-lg mt-4">Feel free to reach out to me via email or through my social media accounts.</p>
      </template>
    </GSectionTitle>

    <p
      class="p-4 rounded-md border border-blue-graphite/20 bg-white text-corbeau dark:border-perfect-white/15 dark:bg-corbeau dark:text-perfect-white font-thin"
    >
      <BaseTextsEmail ref="emailComp" />
    </p>
    <ClientOnly>
      <div v-if="isSupported">
        <GButton type="button" @click="copy(email)">
          <GIcon name="octicon:copy-24" class="inline" />
          {{ copied ? 'Copied' : 'Copy' }} to clipboard{{ copied ? '!' : '' }}
        </GButton>
      </div>
    </ClientOnly>

    <hr class="my-8" />

    <p>You can also contact me on the social media accounts where I am most active:</p>

    <images-social-networks class="flex-col gap-4" :should-display-names="true" :only-socials="true" />
  </div>
</template>

<script lang="ts" setup>
import { GSectionTitle } from '@graficos/g-section-title'
import { useClipboard } from '@vueuse/core'
import { GButton } from '@graficos/g-button'

import BaseTextsEmail from '~/components/base-texts/email.vue'
import { ogImages } from '~/config/og'

const { APP_URL } = useRuntimeConfig().public
const title = 'Contact'
const description = 'Feel free to reach out to me via email or through my social media accounts.'
const ogImage = new URL(ogImages.contact, APP_URL).href

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogUrl: new URL('/contact', APP_URL).href,
  ogType: 'website',
  ogImage,
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: ogImage,
  twitterCard: 'summary_large_image',
})

const emailComp = useTemplateRef('emailComp')
const email = computed(() => emailComp.value?.el?.innerText)

const { copy, copied, isSupported } = useClipboard({ source: email.value || '' })
</script>
