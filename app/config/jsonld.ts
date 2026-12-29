import socialLinks from './social-links'

const SITE_NAME = 'graficos.net'
const AUTHOR_NAME = 'Paul Melero'
const AUTHOR_JOB_TITLE = 'Web Engineer'
const NEWSLETTER_NAME = 'GRAFICOZZ'
const SITE_DESCRIPTION =
  'Personal website of Paul Melero, Web Engineer: blog posts, newsletter drops, curated collections and open source projects.'

const licenseUrls: Record<string, string> = {
  MIT: 'https://spdx.org/licenses/MIT.html',
  'Apache-2.0': 'https://spdx.org/licenses/Apache-2.0.html',
}

export type JsonLd = Record<string, unknown>

export type ItemListEntry = {
  name: string
  url: string
  description?: string
}

const absoluteUrl = (url: string, baseUrl: string) => new URL(url, baseUrl).href
const personId = (baseUrl: string) => `${baseUrl}/#person`
const websiteId = (baseUrl: string) => `${baseUrl}/#website`
const blogId = (baseUrl: string) => `${baseUrl}/blog#blog`
const newsletterId = (baseUrl: string) => `${baseUrl}/newsletter#newsletter`

export const buildPerson = (baseUrl: string): JsonLd => ({
  '@type': 'Person',
  '@id': personId(baseUrl),
  name: AUTHOR_NAME,
  url: `${baseUrl}/`,
  jobTitle: AUTHOR_JOB_TITLE,
  sameAs: [socialLinks.github.link, socialLinks.linkedin.link, socialLinks.mu.link],
})

export const buildWebsite = (baseUrl: string): JsonLd => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': websiteId(baseUrl),
      name: SITE_NAME,
      url: `${baseUrl}/`,
      description: SITE_DESCRIPTION,
      inLanguage: 'en',
      publisher: { '@id': personId(baseUrl) },
    },
    buildPerson(baseUrl),
  ],
})

type ArticleInput = {
  url: string
  title: string
  description?: string
  image?: string
  datePublished?: string
  dateModified?: string
  lang?: string
  keywords?: string[]
}

const buildArticle = (
  baseUrl: string,
  type: 'Article' | 'BlogPosting',
  article: ArticleInput,
  isPartOf: JsonLd
): JsonLd => {
  const url = absoluteUrl(article.url, baseUrl)
  const person = buildPerson(baseUrl)

  return {
    '@context': 'https://schema.org',
    '@type': type,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: article.title,
    ...(article.description && { description: article.description }),
    image: absoluteUrl(article.image ?? '/cover.png', baseUrl),
    ...(article.datePublished && { datePublished: article.datePublished }),
    ...(article.dateModified && { dateModified: article.dateModified }),
    ...(article.keywords?.length && { keywords: article.keywords.join(', ') }),
    inLanguage: article.lang?.toLowerCase() ?? 'en',
    author: person,
    publisher: person,
    isPartOf,
  }
}

export const buildBlogPosting = (baseUrl: string, post: ArticleInput): JsonLd =>
  buildArticle(baseUrl, 'BlogPosting', post, {
    '@type': 'Blog',
    '@id': blogId(baseUrl),
    name: `${SITE_NAME} Blog`,
    url: `${baseUrl}/blog`,
  })

export const buildNewsletterArticle = (baseUrl: string, drop: ArticleInput): JsonLd =>
  buildArticle(baseUrl, 'Article', drop, {
    '@type': 'Periodical',
    '@id': newsletterId(baseUrl),
    name: NEWSLETTER_NAME,
    url: `${baseUrl}/newsletter`,
  })

export const buildPeriodical = (baseUrl: string, periodical: { name: string; description?: string }): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'Periodical',
  '@id': newsletterId(baseUrl),
  url: `${baseUrl}/newsletter`,
  name: periodical.name,
  ...(periodical.description && { description: periodical.description }),
  inLanguage: 'en',
  author: buildPerson(baseUrl),
  publisher: buildPerson(baseUrl),
})

export const buildBlog = (
  baseUrl: string,
  blog: { name: string; description?: string; posts: { url: string; title: string; date?: string }[] }
): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'Blog',
  '@id': blogId(baseUrl),
  url: `${baseUrl}/blog`,
  name: blog.name,
  ...(blog.description && { description: blog.description }),
  inLanguage: 'en',
  author: buildPerson(baseUrl),
  publisher: buildPerson(baseUrl),
  blogPost: blog.posts.map((post) => ({
    '@type': 'BlogPosting',
    url: absoluteUrl(post.url, baseUrl),
    headline: post.title,
    ...(post.date && { datePublished: post.date }),
  })),
})

export const buildCollectionPage = (
  baseUrl: string,
  page: { url: string; name: string; description?: string; about?: JsonLd; items: ItemListEntry[] }
): JsonLd => ({
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  url: absoluteUrl(page.url, baseUrl),
  name: page.name,
  ...(page.description && { description: page.description }),
  ...(page.about && { about: page.about }),
  inLanguage: 'en',
  mainEntity: {
    '@type': 'ItemList',
    numberOfItems: page.items.length,
    itemListElement: page.items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: absoluteUrl(item.url, baseUrl),
      name: item.name,
      ...(item.description && { description: item.description }),
    })),
  },
})

export const buildSoftwareSourceCode = (
  baseUrl: string,
  project: {
    pageUrl: string
    name: string
    description?: string
    url?: string
    repositoryUrl?: string
    license?: string
    keywords?: string[]
  }
): JsonLd => {
  const pageUrl = absoluteUrl(project.pageUrl, baseUrl)
  const license = project.license ? licenseUrls[project.license] : undefined

  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareSourceCode',
    url: project.url || pageUrl,
    mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
    name: project.name,
    ...(project.description && { description: project.description }),
    ...(project.repositoryUrl && { codeRepository: project.repositoryUrl }),
    ...(license && { license }),
    ...(project.keywords?.length && { keywords: project.keywords.join(', ') }),
    author: buildPerson(baseUrl),
  }
}
