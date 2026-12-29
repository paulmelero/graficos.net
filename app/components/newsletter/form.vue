<template>
  <form
    :action="endpoint"
    method="POST"
    class="rounded-md border border-blue-graphite/20 bg-white p-5 text-left dark:border-perfect-white/15 dark:bg-corbeau sm:p-6"
    :aria-busy="status === 'loading' ? 'true' : undefined"
    @submit.prevent="subscribe"
  >
    <div class="grid gap-4 sm:grid-cols-2">
      <div>
        <label :for="nameId" class="font-ibm text-sm font-bold text-blue-graphite dark:text-perfect-white">
          Name <span class="font-normal text-blue-graphite/75 dark:text-perfect-white/75">(optional)</span>
        </label>
        <input
          :id="nameId"
          v-model="name"
          type="text"
          name="name"
          autocomplete="name"
          maxlength="100"
          enterkeyhint="next"
          placeholder="Your name"
          class="mt-1 w-full border-b border-blue-graphite/60 bg-transparent py-2 font-ibm text-base text-corbeau outline-hidden placeholder:text-blue-graphite/75 focus-visible:border-lush-aqua focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lush-aqua dark:border-dark-ages dark:text-perfect-white dark:placeholder:text-perfect-white/70 dark:focus-visible:border-often-orange dark:focus-visible:outline-often-orange"
        />
      </div>
      <div>
        <label :for="emailId" class="font-ibm text-sm font-bold text-blue-graphite dark:text-perfect-white"
          >Email</label
        >
        <input
          :id="emailId"
          v-model="email"
          type="email"
          name="email"
          autocomplete="email"
          spellcheck="false"
          enterkeyhint="send"
          :aria-invalid="invalid ? 'true' : undefined"
          :aria-describedby="describedBy"
          placeholder="you@example.com"
          required
          class="mt-1 w-full border-b border-blue-graphite/60 bg-transparent py-2 font-ibm text-base text-corbeau outline-hidden placeholder:text-blue-graphite/75 focus-visible:border-lush-aqua focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lush-aqua dark:border-dark-ages dark:text-perfect-white dark:placeholder:text-perfect-white/70 dark:focus-visible:border-often-orange dark:focus-visible:outline-often-orange"
          @input="clearError"
        />
      </div>
    </div>

    <div class="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center justify-between">
      <div class="flex flex-col gap-2">
        <GButton type="submit" class="w-full sm:w-auto" :disabled="status === 'loading'">
          {{ status === 'loading' ? 'Subscribing…' : 'Subscribe' }}
        </GButton>

        <div
          v-if="message"
          :id="messageId"
          :role="status === 'error' ? 'alert' : 'status'"
          class="text-sm font-bold sm:max-w-56"
          :class="
            status === 'error'
              ? 'w-fit rounded bg-often-orange px-2 py-1 text-corbeau'
              : 'text-corbeau dark:text-perfect-white'
          "
        >
          {{ message }}
        </div>
      </div>
      <div>
        <div ref="turnstileEl" />
      </div>
    </div>

    <div :id="noteId" class="mt-3 text-xs text-blue-graphite dark:text-perfect-white/75">
      No spam. Unsubscribe anytime.
      <NuxtLink to="/privacy" class="underline dark:text-perfect-white">Privacy</NuxtLink>.
    </div>
  </form>
</template>

<script lang="ts" setup>
import { useId } from 'vue'
import { GButton } from '@graficos/g-button'
import { useColorMode } from '@graficos/g-theme-switcher'

const { NEWSLETTER_URL, TURNSTILE_SITE_KEY } = useRuntimeConfig().public
const endpoint = `${NEWSLETTER_URL}/api/subscribe`

type Turnstile = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string
      theme: 'light' | 'dark'
      callback: (token: string) => void
      'expired-callback': () => void
    }
  ) => string
  reset: (widgetId?: string) => void
  remove: (widgetId?: string) => void
}

const getTurnstile = () => (window as Window & { turnstile?: Turnstile }).turnstile

const { resolved: resolvedColorMode } = useColorMode()
const turnstileEl = ref<HTMLElement>()
const turnstileToken = ref('')
let turnstileWidgetId: string | undefined
let turnstileScript: Promise<void> | undefined

const loadTurnstile = () => {
  if (getTurnstile()) return Promise.resolve()

  turnstileScript ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Turnstile failed to load'))
    document.head.append(script)
  })

  return turnstileScript
}

onMounted(async () => {
  // If the script cannot load, submitting fails server-side instead of blocking the form.
  await loadTurnstile().catch(() => {})

  const turnstile = getTurnstile()

  if (!turnstile || !turnstileEl.value) return

  turnstileWidgetId = turnstile.render(turnstileEl.value, {
    sitekey: TURNSTILE_SITE_KEY,
    theme: resolvedColorMode.value === 'dark' ? 'dark' : 'light',
    callback: (token) => {
      turnstileToken.value = token
    },
    'expired-callback': () => {
      turnstileToken.value = ''
    },
  })
})

onBeforeUnmount(() => {
  if (turnstileWidgetId) getTurnstile()?.remove(turnstileWidgetId)
})

const name = ref('')
const email = ref('')
const status = ref<'idle' | 'loading' | 'success' | 'error'>('idle')
const message = ref('')
const invalid = ref(false)
const nameId = useId()
const emailId = useId()
const noteId = useId()
const messageId = useId()

const describedBy = computed(() => (status.value === 'error' ? `${noteId} ${messageId}` : noteId))

const clearError = () => {
  if (status.value !== 'error') return

  status.value = 'idle'
  message.value = ''
  invalid.value = false
}

const subscribe = async () => {
  if (status.value === 'loading') return

  status.value = 'loading'
  message.value = ''
  invalid.value = false

  try {
    const result = await $fetch<{ ok: boolean; pending?: boolean }>(endpoint, {
      method: 'POST',
      body: { email: email.value, name: name.value.trim() || undefined, 'cf-turnstile-response': turnstileToken.value },
    })

    if (!result.ok) throw new Error('subscribe failed')

    name.value = ''
    email.value = ''
    status.value = 'success'
    message.value = result.pending ? 'Check your inbox to confirm.' : "You're on the list."
  } catch (error) {
    const data = (error as { data?: { error?: string } }).data

    invalid.value = data?.error === 'invalid_email'
    status.value = 'error'
    message.value = invalid.value ? 'Enter a valid email address.' : 'Something went wrong. Try again in a minute.'
  } finally {
    // Tokens are single-use; reset so a retry gets a fresh one.
    turnstileToken.value = ''

    if (turnstileWidgetId) getTurnstile()?.reset(turnstileWidgetId)
  }
}
</script>
