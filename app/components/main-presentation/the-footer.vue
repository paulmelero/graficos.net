<template>
  <GFooter variant="full" class="site-footer" :link-component="NuxtLink" :groups="footerGroups">
    <template #media>
      <svg
        class="hidden h-16 w-16 mx-auto lg:mx-0 lg:block dashed-triangle"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
      >
        <pattern
          id="pattern-checkers-footer"
          x="0"
          y="0"
          width="100%"
          height="1em"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
          fill="var(--footer-frame)"
        >
          <line class="dashed-line" x1="0" y1="8" x2="100%" y2="8" stroke-dasharray="8 4" />
        </pattern>
        <polygon
          stroke-width="2"
          stroke-dasharray="4 4"
          points="
          98,2
          98,98
          2,98
        "
          fill="url(#pattern-checkers-footer)"
        />
      </svg>
    </template>

    <template #brand>
      <div class="site-footer-brand text-center text-perfect-white lg:flex lg:items-center lg:justify-center font-ibm">
        <NuxtImg
          src="/images/sticker.webp"
          width="96"
          height="119"
          alt="colourful explosion around smiling man"
          class="mb-4 lg:mb-0 lg:mx-0 mx-auto w-16 lg:w-24 h-auto"
        />
        <div class="lg:ml-5 lg:text-left">
          <p class="text-xl leading-tight mb-0 dark:font-thin">Paul Melero</p>
          <p class="text-sm leading-tight mt-0 dark:font-thin text-perfect-white mb-4">human | engineer</p>

          <div class="flex items-center justify-center lg:justify-start">
            <ImagesSocialNetworks on-accent />
          </div>
        </div>
      </div>
    </template>
  </GFooter>
</template>

<script lang="ts" setup>
import { NuxtLink } from '#components'
import { GFooter } from '@graficos/g-footer'

import { footerNavigation, footerSharing } from '@/config/pages'

const footerGroups = [
  {
    title: 'Navigation',
    links: footerNavigation.map((link) => ({ label: link.name, href: link.href })),
  },
  {
    title: 'Sharing',
    links: footerSharing.map((link) => ({ label: link.name, href: link.href })),
  },
]
</script>

<style>
.dashed-triangle {
  --footer-frame: var(--palette-often-orange);
  stroke: var(--footer-frame);
}
</style>
