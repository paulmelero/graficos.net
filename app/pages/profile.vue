<template>
  <article class="post-container">
    <GSectionTitle class="mb-12">
      <h1 class="text-2xl sm:text-3xl">Profile</h1>
      <template #subtitle>
        <p>Your account and the data linked to your comments.</p>
      </template>
    </GSectionTitle>

    <ClientOnly>
      <div v-if="ready && loggedIn && user">
        <section
          class="rounded-md border border-blue-graphite/20 bg-white p-5 text-corbeau dark:border-perfect-white/15 dark:bg-corbeau dark:text-perfect-white sm:p-6"
        >
          <h2 class="mb-4 font-ibm text-lg font-bold">Account</h2>
          <div class="flex items-start gap-4">
            <GAvatar
              :src="user.image || undefined"
              :name="user.name ?? undefined"
              alt=""
              style="--g-avatar-size: 3.5rem; --g-avatar-font-size: 1.125rem"
            />
            <div class="min-w-0">
              <p class="mb-0 truncate font-ibm font-bold">{{ user.name }}</p>
              <p class="mb-0 truncate text-sm text-blue-graphite/75 dark:text-perfect-white/70">{{ user.email }}</p>
            </div>
          </div>

          <div class="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" :class="secondaryButton" @click="logout">Log out</button>
          </div>

          <p class="mt-5 mb-0 text-sm text-blue-graphite/75 dark:text-perfect-white/70">
            For comments, I store a snapshot of your display name and avatar at the time you post, plus your comment
            text and reactions. I never store your email with your comments.
            <NuxtLink to="/privacy">How I handle your data</NuxtLink>.
          </p>
        </section>

        <section class="mt-10 border-t border-blue-graphite/15 pt-8 dark:border-perfect-white/15">
          <h2 class="mb-2 font-ibm text-lg font-bold">Delete my account and data</h2>
          <p class="text-sm text-blue-graphite/75 dark:text-perfect-white/70">
            This permanently deletes your account and the comments and reactions you created. Comments that already have
            replies are kept anonymous so the conversation still makes sense. This action cannot be undone.
          </p>

          <template v-if="sessionFresh && !sessionExpired">
            <button v-if="!deleteOpen" type="button" :class="dangerButton" @click="deleteOpen = true">
              Delete my account and data
            </button>
            <div
              v-else
              role="group"
              aria-label="Confirm account deletion"
              class="mt-4 rounded-md border border-often-orange/50 bg-often-orange/10 p-4"
            >
              <p class="mb-3 text-sm font-bold">Are you sure? This cannot be undone.</p>
              <div class="flex flex-wrap items-center gap-3">
                <GButton type="button" class="text-sm" :disabled="deleting" @click="confirmDelete">
                  {{ deleting ? 'Deleting…' : 'Yes, delete everything' }}
                </GButton>
                <button type="button" :class="secondaryButton" :disabled="deleting" @click="deleteOpen = false">
                  Cancel
                </button>
              </div>
            </div>
          </template>
          <template v-else>
            <p class="mt-4 text-sm text-blue-graphite dark:text-perfect-white/75">
              For security, deleting your account requires a recent sign-in. Sign in again to continue.
            </p>
            <div class="mt-3 flex flex-wrap gap-3">
              <button
                v-for="provider in providers"
                :key="provider"
                type="button"
                :class="secondaryButton"
                @click="signIn(provider)"
              >
                Sign in again with {{ providerLabel(provider) }}
              </button>
            </div>
          </template>

          <p v-if="deleteError" role="alert" class="mt-3 mb-0 text-sm font-bold text-corbeau dark:text-perfect-white">
            {{ deleteError }}
          </p>
        </section>
      </div>

      <section
        v-else-if="ready"
        class="rounded-md border border-blue-graphite/20 bg-white p-5 text-corbeau dark:border-perfect-white/15 dark:bg-corbeau dark:text-perfect-white sm:p-6"
      >
        <p class="mb-4 text-blue-graphite dark:text-perfect-white/75">
          Sign in to manage your account and comment data.
        </p>
        <div class="flex flex-wrap gap-3">
          <GButton
            v-for="provider in providers"
            :key="provider"
            type="button"
            class="text-sm"
            @click="signIn(provider)"
          >
            Continue with {{ providerLabel(provider) }}
          </GButton>
        </div>
      </section>

      <p v-else role="status" class="mb-0 font-ibm text-sm text-blue-graphite/75 dark:text-perfect-white/75">
        Loading your account…
      </p>

      <template #fallback>
        <p role="status" class="mb-0 font-ibm text-sm text-blue-graphite/75 dark:text-perfect-white/75">
          Loading your account…
        </p>
      </template>
    </ClientOnly>
  </article>
</template>

<script setup lang="ts">
import { GAvatar } from '@graficos/g-avatar'
import { GButton } from '@graficos/g-button'
import { GSectionTitle } from '@graficos/g-section-title'
// User data must never land in prerendered HTML, so the page content is
// client-only. The worker session is fetched after hydration.
useSeoMeta({
  title: 'Profile',
  robots: 'noindex, nofollow',
})

const { user, session, ready, loggedIn, signOut } = useUserSession()
const { signIn } = useCommentsSession()

const providers = ['github', 'google']
const providerLabels: Record<string, string> = { github: 'GitHub', google: 'Google' }
function providerLabel(provider: string) {
  return providerLabels[provider] ?? provider
}

const secondaryButton =
  'rounded-md border border-blue-graphite/30 px-4 py-2 font-ibm text-sm font-bold text-corbeau transition-colors hover:border-lush-aqua hover:text-lush-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lush-aqua disabled:cursor-not-allowed disabled:opacity-50 dark:border-perfect-white/25 dark:text-perfect-white dark:hover:border-often-orange dark:hover:text-often-orange dark:focus-visible:outline-often-orange'

const dangerButton =
  'mt-4 rounded-md border border-often-orange/70 px-4 py-2 font-ibm text-sm font-bold text-corbeau transition-colors hover:bg-often-orange hover:text-corbeau focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lush-aqua dark:text-perfect-white dark:hover:text-corbeau dark:focus-visible:outline-often-orange'

// Better Auth's self-delete requires a session newer than `session.freshAge`
// (default 1 day). The worker enforces the real value; this mirrors it for UX.
const FRESH_AGE_SECONDS = 60 * 60 * 24
const sessionFresh = computed(() => {
  const createdAt = session.value?.createdAt
  if (!createdAt) return true
  return (Date.now() - new Date(createdAt).getTime()) / 1000 < FRESH_AGE_SECONDS
})

const deleteOpen = ref(false)
const deleting = ref(false)
const deleteError = ref<string | null>(null)
const sessionExpired = ref(false)

async function logout() {
  await signOut().catch(() => {})
  await navigateTo('/')
}

async function confirmDelete() {
  deleting.value = true
  deleteError.value = null
  try {
    await $fetch('/api/me', { method: 'DELETE' })
    await signOut().catch(() => {})
    await navigateTo('/')
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode
    if (status === 409) sessionExpired.value = true
    else deleteError.value = 'Something went wrong while deleting. Please try again.'
    deleteOpen.value = false
  } finally {
    deleting.value = false
  }
}
</script>
