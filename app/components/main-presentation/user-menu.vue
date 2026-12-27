<template>
  <ClientOnly>
    <div v-if="ready && loggedIn && user" class="hidden sm:block">
      <button
        :id="triggerId"
        type="button"
        :popovertarget="menuId"
        :aria-expanded="menuOpen ? 'true' : 'false'"
        :aria-controls="menuId"
        class="user-menu-trigger flex items-center gap-1 rounded-full p-1 text-perfect-white transition-colors hover:text-often-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-often-orange aria-expanded:text-often-orange"
      >
        <GAvatar :src="user.image || undefined" :name="user.name ?? undefined" alt="" class="user-avatar" />
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
          class="h-4 w-4 transition-transform"
          :class="menuOpen ? 'rotate-180' : ''"
        >
          <path
            fill-rule="evenodd"
            d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
            clip-rule="evenodd"
          />
        </svg>
        <span class="sr-only">Account menu for {{ user.name ?? 'your account' }}</span>
      </button>

      <nav
        :id="menuId"
        ref="menu"
        popover="auto"
        aria-label="Account"
        class="user-menu-panel w-56 rounded-md border border-blue-graphite/20 bg-white p-2 text-corbeau shadow-lg dark:border-perfect-white/15 dark:bg-corbeau dark:text-perfect-white"
        @toggle="onToggle"
      >
        <div class="border-b border-blue-graphite/10 px-2 pb-2 dark:border-perfect-white/10">
          <p class="mb-0 truncate font-ibm text-sm font-bold">{{ user.name }}</p>
          <p v-if="user.email" class="mb-0 truncate text-xs text-blue-graphite/75 dark:text-perfect-white/70">
            {{ user.email }}
          </p>
        </div>
        <div class="mt-1 flex flex-col">
          <NuxtLink to="/profile" :class="menuItemClass" @click="closeMenu">Profile</NuxtLink>
          <button type="button" :class="menuItemClass" @click="logout">Log out</button>
        </div>
      </nav>
    </div>
  </ClientOnly>

  <ClientOnly>
    <div v-if="ready && loggedIn" class="flex flex-col items-center gap-4 sm:hidden">
      <NuxtLink
        to="/profile"
        class="text-xl text-perfect-white no-underline hover:text-often-orange focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-often-orange"
        @click="emit('navigate')"
      >
        Profile
      </NuxtLink>
      <button
        type="button"
        class="p-0 text-xl font-normal text-perfect-white hover:text-often-orange focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-often-orange"
        @click="logoutFromMenu"
      >
        Log out
      </button>
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
import { GAvatar } from '@graficos/g-avatar'

const emit = defineEmits<{
  navigate: []
}>()

const { user, ready, loggedIn, signOut } = useUserSession()

const triggerId = useId()
const menuId = useId()
const menu = useTemplateRef<HTMLElement>('menu')
const menuOpen = ref(false)

const menuItemClass =
  'flex w-full items-center rounded px-2 py-1.5 text-left font-ibm text-sm font-normal text-corbeau no-underline transition-colors hover:bg-blue-graphite/5 hover:text-lush-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lush-aqua dark:text-perfect-white dark:hover:bg-perfect-white/10 dark:hover:text-often-orange dark:focus-visible:outline-often-orange'

function onToggle(event: Event) {
  menuOpen.value = (event.currentTarget as HTMLElement).matches(':popover-open')
}

function closeMenu() {
  if (menu.value?.matches(':popover-open')) menu.value.hidePopover()
}

const route = useRoute()
watch(() => route.fullPath, closeMenu)

async function logout() {
  closeMenu()
  await signOut().catch(() => {})
}

async function logoutFromMenu() {
  await signOut().catch(() => {})
  emit('navigate')
}
</script>

<style scoped>
.user-menu-trigger {
  anchor-name: --user-menu-trigger;
}

.user-menu-trigger .user-avatar {
  --g-border: color-mix(in oklab, var(--g-color-perfect-white) 25%, transparent);
  --g-bg-inset: color-mix(in oklab, var(--g-color-perfect-white) 10%, transparent);
  --g-text: var(--g-color-perfect-white);
}

.user-menu-panel {
  box-sizing: border-box;
  max-inline-size: calc(100vi - 2rem);
}

@supports (top: anchor(bottom)) {
  .user-menu-panel {
    position-anchor: --user-menu-trigger;
    inset: auto;
    top: anchor(bottom);
    right: anchor(right);
    margin: 0.5rem 0 0;
  }
}

@supports not (top: anchor(bottom)) {
  .user-menu-panel {
    position: fixed;
    inset: 4.5rem 1rem auto auto;
    margin: 0;
  }
}
</style>
