export const OG_IMAGE_WIDTH = 1200
export const OG_IMAGE_HEIGHT = 630

export const ogTagSlug = (tag: string) =>
  tag
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const ogImages = {
  home: '/cover.png',
  blog: '/og/blog/index.png',
  blogPost: (slug: string) => `/og/blog/${slug}.png`,
  blogTag: (tag: string) => `/og/blog/tag/${ogTagSlug(tag)}.png`,
  collections: '/og/collections/index.png',
  collectionCategory: (slug: string) => `/og/collections/${slug}.png`,
  topics: '/og/topics/index.png',
  topic: (slug: string) => `/og/topics/${slug}.png`,
  newsletter: '/og/newsletter/index.png',
  newsletterDrops: '/og/newsletter/drops.png',
  newsletterDrop: (slug: string) => `/og/newsletter/${slug}.png`,
  openSource: '/og/open-source/index.png',
  openSourceProject: (slug: string) => `/og/open-source/${slug}.png`,
  slashes: '/og/slashes/index.png',
  slash: (slug: string) => `/og/slashes/${slug}.png`,
  contact: '/og/pages/contact.png',
  privacy: '/og/pages/privacy.png',
} as const

export type OgCard = {
  image: string
  eyebrow: string
  title: string
  description: string
  meta?: string
}

export const ogStaticCards: OgCard[] = [
  {
    image: ogImages.home,
    eyebrow: 'GRAFICOS.NET',
    title: 'Paul Melero',
    description:
      'Personal website of Paul Melero, Web Engineer: blog posts, newsletter drops, curated collections and open source projects.',
    meta: 'human | engineer',
  },
  {
    image: ogImages.blog,
    eyebrow: 'GRAFICOS.NET · BLOG',
    title: 'Blog',
    description: 'Blog - Web development related posts by Paul Melero. Web Engineer located in Spain.',
  },
  {
    image: ogImages.collections,
    eyebrow: 'GRAFICOS.NET · COLLECTIONS',
    title: 'Collections',
    description:
      'A collection of fonts, web projects, movements, websites, animation, 3D and web games discovered by Paul Melero.',
  },
  {
    image: ogImages.topics,
    eyebrow: 'GRAFICOS.NET · TOPICS',
    title: 'Topics',
    description: 'Browse topics across articles, newsletter drops and collections on graficos.net.',
  },
  {
    image: ogImages.newsletter,
    eyebrow: 'GRAFICOS.NET · GRAFICOZZ',
    title: 'GRAFICOZZ',
    description:
      'GRAFICOZZ is a newsletter about the web platform, collections, and things worth sharing. Each issue is a Drop. No fixed schedule.',
  },
  {
    image: ogImages.newsletterDrops,
    eyebrow: 'GRAFICOZZ · DROPS',
    title: 'Drops',
    description: 'Every GRAFICOZZ Drop, newest first.',
  },
  {
    image: ogImages.openSource,
    eyebrow: 'GRAFICOS.NET · OPEN SOURCE',
    title: 'Open Source',
    description: 'Open Source projects of graficos.net.',
  },
  {
    image: ogImages.slashes,
    eyebrow: 'GRAFICOS.NET · SLASHES',
    title: 'Slash Pages',
    description: 'Slash pages list of graficos.net.',
  },
  {
    image: ogImages.contact,
    eyebrow: 'GRAFICOS.NET · CONTACT',
    title: 'Contact',
    description: 'Feel free to reach out to me via email or through my social media accounts.',
  },
  {
    image: ogImages.privacy,
    eyebrow: 'GRAFICOS.NET · PRIVACY',
    title: 'Privacy',
    description: 'What graficos.net collects, why, and how to exercise your data rights.',
  },
]
