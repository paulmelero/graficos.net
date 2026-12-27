import { defineCollection, defineContentConfig } from '@nuxt/content'
import { z } from 'zod'

import { collectionCategorySlugs } from './app/config/collections'
import { topicGroupSlugs } from './app/config/topics'

export default defineContentConfig({
  collections: {
    pages: defineCollection({
      // Load every file inside the `content/pages` directory
      source: 'pages/*.md',
      // Specify the type of content in this collection
      type: 'page',
    }),
    blog: defineCollection({
      // Load every file inside the `content/blog` directory
      source: 'blog/*.md',
      // Specify the type of content in this collection
      type: 'page',
      schema: z.object({
        title: z.string(),
        summary: z.string(),
        description: z.string().default(''),
        tags: z.array(z.string()).default([]),
        topics: z.array(z.string()).default([]),
        lang: z.string().default('en'),
        date: z.string().default(new Date().toISOString()),
        modifiedDate: z.string().default(new Date().toISOString()).optional(),
        thumbnail: z.string().default(''),
      }),
    }),
    newsletter: defineCollection({
      source: 'newsletter/*.md',
      type: 'page',
      schema: z.object({
        title: z.string(),
        summary: z.string(),
        date: z.string(),
        subject: z.string(),
        preheader: z.string().default(''),
        draft: z.boolean().default(false),
        topics: z.array(z.string()).default([]),
      }),
    }),
    slashes: defineCollection({
      // Load every file inside the `content/slashes` directory
      source: 'slashes/*.md',
      // Specify the type of content in this collection
      type: 'page',
    }),
    openSource: defineCollection({
      // Load every file inside the `content/openSource` directory
      source: 'openSource/*.md',
      // Specify the type of content in this collection
      type: 'page',
      schema: z.object({
        title: z.string(),
        summary: z.string(),
        description: z.string().default(''),
        tags: z.array(z.string()).default([]),
        yearCreated: z.number().default(new Date().getFullYear()),
        thumbnail: z.string().default('').optional(),
        url: z.string().default(''),
        repositoryUrl: z.string().default(''),
        license: z.string().default('').optional(),
      }),
    }),
    collections: defineCollection({
      // Load every file inside the `content/collections` directory
      source: 'collections/*.md',
      // Specify the type of content in this collection
      type: 'page',
      schema: z.object({
        title: z.string(),
        link: z.string().url(),
        createdAt: z.string(),
        description: z.string(),
        category: z.enum(collectionCategorySlugs),
        featured: z.boolean().default(false),
        topics: z.array(z.string()).default([]),
      }),
    }),
    topics: defineCollection({
      // Load every file inside the `content/topics` directory
      source: 'topics/*.md',
      // Specify the type of content in this collection
      type: 'page',
      schema: z.object({
        title: z.string(),
        description: z.string(),
        group: z.enum(topicGroupSlugs).optional(),
        related: z.array(z.string()).default([]),
      }),
    }),
    homeSections: defineCollection({
      // Load every file inside the `content/homeSections` directory
      source: 'homeSections/*.md',
      // Specify the type of content in this collection
      type: 'page',
    }),
  },
})
