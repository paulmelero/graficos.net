import type { MaybeRefOrGetter } from 'vue'
import type { JsonLd } from '~/config/jsonld'

export const useJsonLd = (key: string, data: MaybeRefOrGetter<JsonLd>) => {
  useHead({
    script: [
      {
        type: 'application/ld+json',
        key,
        textContent: computed(() => toValue(data)),
      },
    ],
  })
}
