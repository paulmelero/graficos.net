<template>
  <div class="flex items-center">
    <ImagesSocialNetworks :class="iconsClassNames" on-accent />
    <ThemeSwitcher v-if="!hideThemeSwitcher" @click="$emit('click', $event)" />
  </div>
</template>

<script lang="ts" setup>
import ImagesSocialNetworks from '@/components/images/social-networks.vue'
import ThemeSwitcher from '@/components/main-presentation/theme-switcher/theme-switcher.vue'

withDefaults(
  defineProps<{
    iconsClassNames?: string
    hideThemeSwitcher?: boolean
  }>(),
  {
    iconsClassNames: '',
    hideThemeSwitcher: false,
  }
)
</script>
