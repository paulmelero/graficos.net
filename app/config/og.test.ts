import { describe, expect, it } from 'vitest'

import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH, ogImages, ogStaticCards, ogTagSlug } from './og'

describe('OG images', () => {
  it('normalizes tags into stable filenames', () => {
    expect(ogTagSlug('Cloudflare Workers')).toBe('cloudflare-workers')
    expect(ogTagSlug('  TypeScript ')).toBe('typescript')
    expect(ogTagSlug('View Transitions API')).toBe('view-transitions-api')
  })

  it('points every static card at a unique 1200×630 image', () => {
    expect([OG_IMAGE_WIDTH, OG_IMAGE_HEIGHT]).toEqual([1200, 630])

    const images = ogStaticCards.map((card) => card.image)
    expect(new Set(images).size).toBe(images.length)
    expect(images).toEqual(expect.arrayContaining([ogImages.home, ogImages.blog, ogImages.topics, ogImages.contact]))
  })
})
