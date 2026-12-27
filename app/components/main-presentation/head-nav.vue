<template>
  <GHeader :links="headerLinks" :mobile-links="mobileLinks" :link-component="NuxtLink">
    <template #actions="{ close }">
      <MainPresentationUserMenu @navigate="close" />
      <GThemeSwitcher class="ml-3" />
    </template>
  </GHeader>
</template>

<script lang="ts" setup>
import { NuxtLink } from '#components'
import { GHeader } from '@graficos/g-header'
import { GThemeSwitcher } from '@graficos/g-theme-switcher'

import { links, linksWithHome } from '../../config/pages'

const route = useRoute()

const headerLinks = computed(() =>
  links
    .filter((link) => link.head)
    .map((link) => ({
      label: link.name,
      href: link.href,
      title: link.title,
      active: route.path === link.href,
    }))
)

const mobileLinks = computed(() =>
  linksWithHome.map((link) => ({
    label: link.name,
    href: link.href,
    active: route.path === link.href,
  }))
)
</script>
