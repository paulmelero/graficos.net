<template>
  <nav
    class="flex items-center justify-between border-b border-perfect-white/10 bg-blue-graphite text-perfect-white dark:bg-corbeau sm:sticky top-0"
    aria-label="Main Navigation"
  >
    <nuxt-link
      class="flex items-center text-perfect-white hover:text-often-orange [&.router-link-exact-active]:text-often-orange shrink-0 mx-6 py-4 no-underline transition-none"
      to="/"
      aria-label="Go to Home Page"
      @click="closeBurgerMenu"
    >
      <images-logo class="h-8 transition-colors [&>g]:opacity-100" />
    </nuxt-link>
    <ul class="pl-0 h-full w-full flex-1 flex-grow items-center my-0 hidden sm:flex justify-start">
      <template v-for="(link, i) in links" :key="i">
        <li v-if="link.head" class="inline-block">
          <nuxt-link
            :to="link.href"
            :title="link.title"
            class="my-0 text-sm text-perfect-white hover:decoration-often-orange dark:text-often-orange dark:hover:text-perfect-white mr-4"
            >{{ link.name }}</nuxt-link
          >
        </li>
      </template>
    </ul>
    <div class="mr-2 flex items-center gap-2 justify-self-end">
      <ClientOnly>
        <div v-if="ready && loggedIn" class="hidden items-center gap-3 sm:flex">
          <NuxtLink
            to="/profile"
            class="my-0 text-sm text-perfect-white no-underline transition-colors hover:text-often-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-often-orange dark:text-perfect-white dark:hover:text-often-orange"
            >Profile</NuxtLink
          >
          <button
            type="button"
            class="my-0 p-0 text-sm font-normal text-perfect-white transition-colors hover:text-often-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-often-orange dark:text-perfect-white dark:hover:text-often-orange"
            @click="signOut()"
          >
            Log out
          </button>
          <span class="mx-1 h-6 w-px bg-perfect-white/20" aria-hidden="true" />
        </div>
      </ClientOnly>
      <main-presentation-burger-menu ref="burgerMenu" class="flex sm:hidden" />
      <main-presentation-icons-menu class="hidden sm:flex" />
    </div>
  </nav>
</template>

<script lang="ts" setup>
import type BurgerMenu from './burger-menu.vue'
import { links } from '../../config/pages'

const { ready, loggedIn, signOut } = useUserSession()

const burgerMenu = ref<InstanceType<typeof BurgerMenu> | null>(null)
const closeBurgerMenu = () => {
  if (burgerMenu.value && burgerMenu.value.isOpen) {
    burgerMenu.value.isOpen = false
  }
}
</script>
