<template>
  <div class="mt-16 border-t border-blue-graphite/15 pt-10 dark:border-perfect-white/15">
    <Comments :resource="resource" :providers="providers" :classes="classes" :comment-classes="commentClasses">
      <template #header="{ count }">
        <h2 class="mb-6 font-title text-2xl">Comments<span v-if="count"> ({{ count }})</span></h2>
      </template>

      <template #login="{ signIn, providers: loginProviders }">
        <div class="card">
          <p class="mb-4 text-sm text-blue-graphite dark:text-perfect-white/75">Sign in to join the discussion.</p>
          <div class="flex flex-wrap gap-3">
            <button
              v-for="provider in loginProviders"
              :key="provider"
              type="button"
              class="pill-button text-sm"
              @click="signIn(provider)"
            >
              Continue with {{ providerLabel(provider) }}
            </button>
          </div>
        </div>
      </template>
    </Comments>
  </div>
</template>

<script setup lang="ts">
defineProps<{ resource: string }>()

const providers = ['github', 'google']

const providerLabels: Record<string, string> = { github: 'GitHub', google: 'Google' }
function providerLabel(provider: string) {
  return providerLabels[provider] ?? provider
}

const classes = {
  list: 'space-y-4',
  loadMoreButton: 'pill-button mt-4 text-sm',
}

const commentClasses = {
  root: 'card',
  footer: 'mt-3 flex flex-wrap items-center gap-x-4 gap-y-2',
  actions: 'flex gap-3 text-sm',
  reactions: 'flex gap-2 text-sm',
  replyButton: 'underline hover:text-often-orange dark:hover:text-often-orange',
  editButton: 'underline hover:text-often-orange dark:hover:text-often-orange',
  deleteButton: 'underline hover:text-often-orange dark:hover:text-often-orange',
  reactionButton:
    'rounded border border-blue-graphite/20 px-2 py-0.5 text-xs aria-pressed:bg-often-orange aria-pressed:text-corbeau dark:border-perfect-white/20',
  viewRepliesButton: 'text-sm underline hover:text-often-orange',
  loadMoreRepliesButton: 'text-sm underline hover:text-often-orange',
  replies: 'mt-4',
  repliesList: 'space-y-3 border-l border-blue-graphite/15 pl-4 dark:border-perfect-white/15',
}
</script>

<style scoped>
:deep([data-nc-comment-composer]) {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

:deep([data-nc-comment-composer] textarea) {
  width: 100%;
  border: 1px solid color-mix(in oklab, var(--palette-blue-graphite) 20%, transparent);
  background: var(--palette-white);
  padding: 0.75rem;
  color: inherit;
}

:deep(.dark [data-nc-comment-composer] textarea) {
  border-color: color-mix(in oklab, var(--palette-perfect-white) 20%, transparent);
  background: var(--palette-corbeau);
}

:deep([data-nc-comment-composer] button) {
  align-self: flex-start;
  border-radius: 0.25rem;
  background: var(--palette-often-orange);
  padding: 0.5rem 1.5rem;
  color: var(--palette-corbeau);
}

:deep([data-nc-comment-composer] button:disabled) {
  opacity: 0.5;
}
</style>
