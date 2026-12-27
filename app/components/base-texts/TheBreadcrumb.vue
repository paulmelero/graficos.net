<template>
  <nav aria-label="Breadcrumb" class="font-ibm text-sm">
    <ol class="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 p-0 list-none">
      <li v-for="(item, index) in items" :key="`${item.to ?? 'current'}-${index}`" class="mb-0 flex items-center gap-2">
        <NuxtLink v-if="item.to" :to="item.to">{{ item.label }}</NuxtLink>
        <span v-else aria-current="page" class="text-blue-graphite dark:text-perfect-white/75">{{ item.label }}</span>
        <span v-if="index < items.length - 1" aria-hidden="true" class="text-blue-graphite dark:text-perfect-white/75"
          >&gt;</span
        >
      </li>
    </ol>
  </nav>
</template>

<script setup lang="ts">
const props = defineProps<{
  parent: { to: string; label: string }
  current: string
}>()

const route = useRoute()
const { APP_URL } = useRuntimeConfig().public

const items = computed(() => [{ label: 'Home', to: '/' }, props.parent, { label: props.current }])

const breadcrumbJsonLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.value.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.label,
    item: new URL(item.to ?? route.path, APP_URL).href,
  })),
}))

useHead({
  script: [
    {
      type: 'application/ld+json',
      key: 'breadcrumb-jsonld',
      textContent: breadcrumbJsonLd,
    },
  ],
})
</script>
