<template>
  <!-- accepts display classes -->
  <ul
    class="flex my-0 pl-0 list-none w-full justify-center"
    :class="{
      'gap-2': !shouldDisplayNames,
    }"
  >
    <template v-for="(network, i) in socialNetworks" :key="i">
      <li v-if="!onlySocials || network.kind === 'social'">
        <base-texts-external-link
          :href="network.link"
          :title="network.name"
          class="no-underline"
          @click="$emit('click')"
        >
          <component
            :is="network.iconFile"
            width="24"
            height="24"
            class="w-6 inline-block align-text-bottom transition-[fill]"
            :class="[
              onAccent
                ? 'fill-perfect-white hover:fill-often-orange'
                : 'fill-corbeau hover:fill-lush-aqua dark:fill-perfect-white dark:hover:fill-often-orange',
              { 'mr-2': shouldDisplayNames },
            ]"
          />
          <span v-if="shouldDisplayNames">{{ network.name }}</span>
        </base-texts-external-link>
      </li>
    </template>
  </ul>
</template>

<script lang="ts" setup>
import { h } from 'vue'

// import IconBsky from './icons/bluesky.vue'
import IconMuSocial from './icons/musocial.vue'
import IconGithub from './icons/github.vue'
import IconLinkedin from './icons/linkedin.vue'

import GIcon from '../GIcon.vue'
import { tw } from '~/core/tw'

const props = withDefaults(
  defineProps<{
    shouldDisplayNames?: boolean
    onlySocials?: boolean
    onAccent?: boolean
  }>(),
  {
    shouldDisplayNames: false,
    onlySocials: false,
    onAccent: false,
  }
)

const publicConfig = useRuntimeConfig().public
const socialNetworks = computed(() => {
  return [
    {
      name: 'Mu',
      kind: 'social',
      link: publicConfig.socialLinks.mu.link,
      iconFile: IconMuSocial,
    },
    {
      name: 'GitHub',
      kind: 'social',
      link: publicConfig.socialLinks.github.link,
      iconFile: IconGithub,
    },
    {
      name: 'LinkedIn',
      kind: 'social',
      link: publicConfig.socialLinks.linkedin.link,
      iconFile: IconLinkedin,
    },
    {
      name: 'Go to RSS feed URL',
      kind: 'content-syndication',
      link: '/feed.xml',
      iconFile: () =>
        h(GIcon, {
          name: 'material-symbols-light:rss-feed-rounded',
          width: '24',
          height: '24',
          class: props.onAccent
            ? tw`text-perfect-white hover:text-often-orange !transition-[color]`
            : tw`text-corbeau hover:text-lush-aqua dark:text-perfect-white dark:hover:text-often-orange !transition-[color]`,
        }),
    },
  ]
})
</script>
