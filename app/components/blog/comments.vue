<template>
  <div class="blog-comments mt-16 border-t border-blue-graphite/15 pt-10 dark:border-perfect-white/15">
    <Comments :resource="resource" :providers="providers" :classes="classes" :comment-classes="commentClasses">
      <template #header>
        <h2 class="mb-6 font-title text-2xl sm:text-3xl">Comments</h2>
      </template>

      <template #loading>
        <p role="status" class="mb-0 font-ibm text-sm text-blue-graphite/75 dark:text-perfect-white/75">
          Loading comments…
        </p>
      </template>

      <template #error>
        <p
          role="alert"
          class="mb-0 rounded-md border border-often-orange/50 bg-often-orange/10 px-4 py-3 text-sm text-corbeau dark:bg-often-orange/15 dark:text-perfect-white"
        >
          Comments could not be loaded. Refresh the page to try again.
        </p>
      </template>

      <template #empty>
        <div
          class="rounded-md border border-dashed border-blue-graphite/25 px-6 py-8 text-center dark:border-perfect-white/20"
        >
          <p class="mb-0 text-blue-graphite dark:text-perfect-white/75">No comments yet. Start the conversation.</p>
        </div>
      </template>

      <template #comment-author="{ comment }">
        <div class="mb-3 flex items-start gap-3">
          <img
            v-if="comment.authorImage"
            :src="comment.authorImage"
            alt=""
            width="32"
            height="32"
            loading="lazy"
            referrerpolicy="no-referrer"
            class="h-8 w-8 m-0 shrink-0 rounded-full border border-blue-graphite/15 object-cover dark:border-perfect-white/15"
          />
          <span
            v-else
            aria-hidden="true"
            class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-graphite/10 font-ibm text-sm font-bold text-corbeau dark:bg-perfect-white/10 dark:text-perfect-white"
          >
            {{ authorInitial(comment.authorName) }}
          </span>
          <div class="min-w-0">
            <p class="mb-0 truncate font-ibm text-sm font-bold text-corbeau dark:text-perfect-white">
              {{ comment.authorName ?? t('deletedAuthor') }}
            </p>
            <time
              v-if="comment.createdAt"
              :datetime="comment.createdAt"
              class="block text-xs text-blue-graphite/75 dark:text-perfect-white/60"
            >
              {{ formatCommentDate(comment.createdAt) }}
            </time>
          </div>
        </div>
      </template>

      <template #comment-body="{ comment }">
        <p
          v-if="comment.body"
          class="mb-0 whitespace-pre-wrap text-corbeau [overflow-wrap:anywhere] dark:text-perfect-white"
        >
          {{ comment.body }}
        </p>
        <p v-else class="mb-0 italic text-blue-graphite/70 dark:text-perfect-white/60">
          {{ t('deleted') }}
        </p>
      </template>

      <template #reaction="{ type, count, active, toggle }">
        <button
          type="button"
          :aria-pressed="active"
          :aria-label="t('reactWith', { type })"
          :class="[
            'flex min-h-6 items-center gap-1.5 rounded-full border px-2.5 py-1 font-ibm text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lush-aqua dark:focus-visible:outline-often-orange',
            active
              ? 'border-often-orange bg-often-orange text-corbeau dark:border-often-orange dark:bg-often-orange dark:text-corbeau'
              : 'border-blue-graphite/25 text-blue-graphite hover:border-lush-aqua hover:text-lush-aqua dark:border-perfect-white/20 dark:text-perfect-white/80 dark:hover:border-often-orange dark:hover:text-often-orange',
          ]"
          @click="toggle()"
        >
          <span aria-hidden="true" class="text-sm leading-none">{{ active ? '♥' : '♡' }}</span>
          <span class="capitalize">{{ type }}</span>
          <span v-if="count" class="tabular-nums">{{ count }}</span>
        </button>
      </template>

      <template #login="{ signIn, providers: loginProviders }">
        <div
          class="rounded-md border border-blue-graphite/20 bg-white p-5 dark:border-perfect-white/15 dark:bg-corbeau sm:p-6 mt-6"
        >
          <p class="mb-4 text-blue-graphite dark:text-perfect-white/75">Sign in to leave a comment.</p>
          <div class="flex flex-wrap gap-3">
            <button
              v-for="provider in loginProviders"
              :key="provider"
              type="button"
              class="pill-button text-sm disabled:cursor-not-allowed disabled:opacity-50"
              @click="signIn(provider)"
            >
              Continue with {{ providerLabel(provider) }}
            </button>
          </div>
        </div>
      </template>

      <template #footer>
        <p class="mt-4 mb-0 text-xs font-ibm text-blue-graphite/75 dark:text-perfect-white/60">
          Comments are public. See how I handle your data in the
          <NuxtLink to="/privacy" class="underline underline-offset-2 hover:text-lush-aqua dark:hover:text-often-orange"
            >privacy policy</NuxtLink
          >
          and manage your account on your
          <NuxtLink to="/profile" class="underline underline-offset-2 hover:text-lush-aqua dark:hover:text-often-orange"
            >profile</NuxtLink
          >.
        </p>
      </template>
    </Comments>
  </div>
</template>

<script setup lang="ts">
defineProps<{ resource: string }>()

const { t } = useCommentsMessages()

const providers = ['github', 'google']

const providerLabels: Record<string, string> = { github: 'GitHub', google: 'Google' }
function providerLabel(provider: string) {
  return providerLabels[provider] ?? provider
}

function authorInitial(name?: string | null) {
  return (name ?? '').trim().charAt(0).toUpperCase() || '?'
}

const dateFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})
function formatCommentDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : dateFormatter.format(date)
}

const classes = {
  root: 'mb-0',
  list: 'mb-0 list-none space-y-4 pl-0',
  loadMoreButton:
    'mt-6 rounded-md border border-blue-graphite/30 px-4 py-2 font-ibm text-sm font-bold text-corbeau transition-colors hover:border-lush-aqua hover:text-lush-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lush-aqua dark:border-perfect-white/20 dark:text-perfect-white dark:hover:border-often-orange dark:hover:text-often-orange dark:focus-visible:outline-often-orange',
}

const actionButton =
  'min-h-6 rounded px-2 py-1 font-ibm text-xs font-bold text-blue-graphite/80 transition-colors hover:bg-blue-graphite/5 hover:text-lush-aqua focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lush-aqua dark:text-perfect-white/75 dark:hover:bg-perfect-white/5 dark:hover:text-often-orange dark:focus-visible:outline-often-orange'

const commentClasses = {
  root: 'comment-card rounded-md border border-blue-graphite/15 bg-white p-4 dark:border-perfect-white/10 dark:bg-corbeau sm:p-5',
  footer:
    'mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-blue-graphite/10 pt-3 dark:border-perfect-white/10',
  actions: 'flex items-center gap-1',
  reactions: 'flex items-center gap-2',
  replyButton: actionButton,
  editButton: actionButton,
  deleteButton: actionButton,
  viewRepliesButton:
    'mt-3 rounded px-1 py-1 font-ibm text-xs font-bold text-lush-aqua underline underline-offset-2 hover:text-corbeau focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lush-aqua dark:text-often-orange dark:hover:text-perfect-white dark:focus-visible:outline-often-orange',
  loadMoreRepliesButton:
    'rounded px-1 py-1 font-ibm text-xs font-bold text-lush-aqua underline underline-offset-2 hover:text-corbeau focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lush-aqua dark:text-often-orange dark:hover:text-perfect-white dark:focus-visible:outline-often-orange',
  replies: 'mt-4',
  repliesList: 'mb-0 list-none space-y-3 border-l-2 border-often-orange/40 pl-4 dark:border-often-orange/50 sm:pl-5',
  replyItem: 'list-none',
}
</script>

<style>
.blog-comments [data-nc-replies-list] > li > [role='comment'] {
  padding: 0;
  border-color: transparent;
  background-color: transparent;
}

/* The composer is module-owned markup, so its textarea/button need explicit theme colours. */
.blog-comments [data-nc-comment-composer] {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.blog-comments [data-nc-comment-composer] textarea {
  width: 100%;
  min-height: 7rem;
  resize: vertical;
  border: 1px solid color-mix(in oklab, var(--palette-blue-graphite) 35%, transparent);
  border-radius: 0.375rem;
  background-color: var(--palette-white);
  color: var(--palette-corbeau);
  padding: 0.75rem 1rem;
  font-family: var(--font-ibm-sans), sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  caret-color: var(--palette-often-orange);
}

.blog-comments [data-nc-comment-composer] textarea::placeholder {
  color: color-mix(in oklab, var(--palette-blue-graphite) 75%, transparent);
}

.blog-comments [data-nc-comment-composer] textarea:focus-visible {
  outline: 2px solid var(--palette-lush-aqua);
  outline-offset: 2px;
  border-color: var(--palette-lush-aqua);
}

.dark .blog-comments [data-nc-comment-composer] textarea {
  border-color: color-mix(in oklab, var(--palette-perfect-white) 25%, transparent);
  background-color: var(--palette-corbeau);
  color: var(--palette-perfect-white);
}

.dark .blog-comments [data-nc-comment-composer] textarea::placeholder {
  color: color-mix(in oklab, var(--palette-perfect-white) 65%, transparent);
}

.dark .blog-comments [data-nc-comment-composer] textarea:focus-visible {
  outline-color: var(--palette-often-orange);
  border-color: var(--palette-often-orange);
}

.blog-comments [data-nc-comment-composer] textarea:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.blog-comments [data-nc-comment-composer] button {
  align-self: flex-start;
  border-radius: 0.25rem;
  background-color: var(--palette-often-orange);
  color: var(--palette-corbeau);
  padding: 0.5rem 1.25rem;
  font-weight: 700;
  transition:
    background-color 150ms ease-out,
    color 150ms ease-out,
    scale 150ms ease-out;
}

.blog-comments [data-nc-comment-composer] button:hover {
  background-color: var(--palette-corbeau);
  color: var(--palette-perfect-white);
}

.dark .blog-comments [data-nc-comment-composer] button:hover {
  background-color: var(--palette-perfect-white);
  color: var(--palette-corbeau);
}

.blog-comments [data-nc-comment-composer] button:active {
  scale: 0.97;
}

.blog-comments [data-nc-comment-composer] button:focus-visible {
  outline: 2px solid var(--palette-lush-aqua);
  outline-offset: 2px;
}

.dark .blog-comments [data-nc-comment-composer] button:focus-visible {
  outline-color: var(--palette-often-orange);
}

.blog-comments [data-nc-comment-composer] button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
