<template>
  <GPageLayout container="full">
    <template #header>
      <main-presentation-head-nav />
    </template>

    <div class="pb-24"><slot /></div>

    <template #footer>
      <lazy-main-presentation-the-footer />
    </template>
  </GPageLayout>
</template>

<script lang="ts" setup>
import { GPageLayout } from '@graficos/g-page-layout'
</script>
