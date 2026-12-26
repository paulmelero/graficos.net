<template>
  <div class="flex items-center">
    <ImagesSocialNetworks v-if="!hideSocials" :class="iconsClassNames" on-accent />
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
    hideSocials?: boolean
  }>(),
  {
    iconsClassNames: '',
    hideThemeSwitcher: false,
    hideSocials: false,
  }
)
</script>
