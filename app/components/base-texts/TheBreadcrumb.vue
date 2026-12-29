<template>
  <GBreadcrumb :items="items" :link-component="NuxtLink" />
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { GBreadcrumb } from '@graficos/g-breadcrumb'

const props = defineProps<{
  parent: { to: string; label: string }
  current: string
}>()

const route = useRoute()
const { APP_URL } = useRuntimeConfig().public

const items = computed(() => [
  { label: 'Home', href: '/' },
  { label: props.parent.label, href: props.parent.to },
  { label: props.current },
])

const breadcrumbJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.value.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.label,
    item: new URL(item.href ?? route.path, APP_URL).href,
  })),
}))

useJsonLd('breadcrumb-jsonld', breadcrumbJsonLd)
</script>
