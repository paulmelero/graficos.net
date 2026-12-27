<template>
  <GPageLayout class="site-layout relative" :container="container">
    <template #header>
      <main-presentation-head-nav />
    </template>

    <div class="relative z-[2]"><slot /></div>
    <div v-if="container === 'contained'" class="isolate"><div class="bg-container" aria-hidden="true" /></div>

    <template #footer>
      <main-presentation-the-footer />
    </template>
  </GPageLayout>
</template>

<script lang="ts" setup>
import { GPageLayout } from '@graficos/g-page-layout'

withDefaults(
  defineProps<{
    container?: 'contained' | 'full'
  }>(),
  {
    container: 'contained',
  }
)
</script>

<style scoped>
@reference '../../assets/css/main.css';

.site-layout :deep(.g-page-layout__main--contained) {
  flex: 0 0 auto;
}

.bg-container {
  &:after {
    content: '';
    @apply absolute z-0 inset-0 w-full h-full;
    background-image: url('~/assets/images/bgs/curves.svg');
    background-size: 100vw;
    background-repeat: no-repeat;
    pointer-events: none;
    background-position: 80vw -30vw;
  }
}
.dark .bg-container:after {
  filter: opacity(0.1);
}
@media (width >= 48rem) {
  .bg-container:after {
    background-position: 85vw -9vw;
    background-size: 40vw;
  }
}
</style>
