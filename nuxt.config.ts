// Brings Nitro types and module augmentations (routeRules, nitro config) into NuxtConfig.
// oxlint-disable-next-line typescript/triple-slash-reference -- path references have no import equivalent
/// <reference path=".nuxt/nuxt.node.d.ts" />

import { readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { defineNuxtConfig } from 'nuxt/config'
import githubLightHighContrast from 'shiki/themes/github-light-high-contrast.mjs'

import { collectionCategories } from './app/config/collections'
import { findInvalidTopicReferences } from './app/config/topics'
import socialLinks from './app/config/social-links'

const lightCodeTheme = {
  ...githubLightHighContrast,
  name: 'graficos-light',
  // Darken comments from #66707b so they stay AA on Perfect White.
  tokenColors: githubLightHighContrast.tokenColors.map((token) =>
    token.settings?.foreground === '#66707b'
      ? { ...token, settings: { ...token.settings, foreground: '#5f6975' } }
      : token
  ),
}

const APP_NAME = 'graficos.net'
const APP_URL = 'https://graficos.net' // do not end it in slash
const SITE_URL =
  process.env.NUXT_PUBLIC_SITE_URL || (process.env.NODE_ENV === 'development' ? 'http://localhost:1337' : APP_URL)
const MAX_PREFETCH_SIZE = 100 * 1024
const TOPICS_DIR = fileURLToPath(new URL('./content/topics', import.meta.url))
const getTopicSlugs = () =>
  readdirSync(TOPICS_DIR)
    .filter((name) => name.endsWith('.md'))
    .map((name) => name.slice(0, -3))
const invalidTopicReferences: string[] = []

let clientDir = ''

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-20',
  devtools: { enabled: true },
  builder: 'rsbuild',

  // Theme switches animate via View Transitions; cut element transitions so
  // each snapshot captures the final palette instead of mid-colour values.
  colorMode: {
    disableTransition: true,
  },

  devServer: {
    port: 1337,
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: {
      APP_NAME,
      APP_URL,
      siteUrl: SITE_URL,
      NEWSLETTER_URL: 'https://newsletter.graficos.net', // do not end it in slash
      TURNSTILE_SITE_KEY: process.env.TURNSTILE_SITE_KEY || '0x4AAAAAAGgvaELmmJN9WWfU',
      WEBMENTIONS_TOKEN: 'iNlunTkDd9uJ93CWoVrhYw',
      socialLinks,
    },
  },

  experimental: {
    inlineRouteRules: true,
    clientNodeCompat: true,
    staticRoutes: true,
    viteEnvironmentApi: true,
  },

  nitroLegacy: false,

  // Every page is prerendered. Deploying the static output (wrangler.json) keeps
  // unknown paths and missing chunks away from the bundled SSR app, which exceeded
  // the Workers CPU limit when rendering 404s.
  $production: {
    nitro: {
      preset: 'static',
    },
  },

  $development: {
    // Comments API + Better Auth run in the separate Worker at comments/.
    // A route rule beats the module's own server handlers; devProxy alone does not.
    routeRules: {
      '/api/**': { proxy: 'http://localhost:1338/api/**' },
    },
    nitro: {
      alias: {
        'sqlite3.wasm': fileURLToPath(new URL('server/sqlite3-wasm.cjs', import.meta.url)),
      },
    },
  },

  nitro: {
    prerender: {
      autoSubfolderIndex: false,
      // Nitro 3 defaults to false; without it, wildcard route rules never reach dynamic pages.
      crawlLinks: true,
      // Dumps are only used by static Content clients; every page is prerendered.
      ignore: ['/__nuxt_content/**'],
      routes: [
        '/feed',
        '/feed.xml',
        ...getTopicSlugs().flatMap((slug) => [`/topics/${slug}`, `/topics/${slug}/feed.xml`]),
        ...collectionCategories.map((category) => `/collections/${category.slug}`),
      ],
    },
  },

  routeRules: {
    '/': { prerender: true },
    '/blog': { prerender: true },
    '/blog/**': { prerender: true },
    '/collections': { prerender: true },
    '/collections/**': { prerender: true },
    '/contact': { prerender: true },
    '/feed.xml': { prerender: true },
    '/newsletter': { prerender: true },
    '/newsletter/drops': { prerender: true },
    '/opensource': { prerender: true },
    '/opensource/**': { prerender: true },
    '/privacy': { prerender: true },
    '/profile': { prerender: true },
    '/slashes': { prerender: true },
    '/slashes/**': { prerender: true },
    '/topics': { prerender: true },
    '/topics/**': { prerender: true },
  },

  postcss: {
    plugins: {
      '@tailwindcss/postcss': {},
    },
  },

  hooks: {
    // Nuxt Content catches parse-hook errors and ignores the file, so also collect them
    // and fail once content is processed (ready hook) to keep builds honest.
    'content:file:afterParse': ({ file, content, collection }) => {
      const knownSlugs = getTopicSlugs()
      const report = (message: string) => {
        invalidTopicReferences.push(`${message} in ${file.path}`)
        throw new Error(message)
      }

      if (collection.name === 'topics') {
        const related = Array.isArray(content.related) ? content.related : []
        const invalid = findInvalidTopicReferences(related, knownSlugs)
        if (invalid.length) report(`Unknown related topic(s) ${invalid.join(', ')}`)
        return
      }

      if (!['blog', 'newsletter', 'collections'].includes(collection.name)) return

      const topics = Array.isArray(content.topics) ? content.topics : []
      if (topics.length !== new Set(topics).size) {
        report('Duplicate topic references')
      }
      const invalid = findInvalidTopicReferences(topics, knownSlugs)
      if (invalid.length) {
        report(`Unknown topic reference(s) ${invalid.join(', ')}`)
      }
    },

    // Prefetch only low-weight chunks. Cloudflare refuses prefetch requests to Worker
    // routes only while Speed Brain is enabled, so this is a bandwidth policy, not a fix.
    'nitro:init': (nitro) => {
      nitro.hooks.hook('prerender:generate', (route) => {
        if (typeof route.contents !== 'string' || !route.contents.includes('data-nuxt-prefetch')) return

        const publicDir = nitro.options.output.publicDir
        route.contents = route.contents.replace(
          /<template data-nuxt-prefetch>([\s\S]*?)<\/template>/g,
          (_, links: string) => {
            const kept = links.replace(/<link[^>]*href="([^"]+)"[^>]*>/g, (tag, href: string) => {
              if (!href.startsWith('/_nuxt/')) return tag
              const size = [publicDir, clientDir].reduce<number | undefined>((found, dir) => {
                if (found !== undefined || !dir) return found
                try {
                  return statSync(join(dir, href)).size
                } catch {
                  return undefined
                }
              }, undefined)
              return size === undefined || size <= MAX_PREFETCH_SIZE ? tag : ''
            })
            return kept ? `<template data-nuxt-prefetch>${kept}</template>` : ''
          }
        )
      })
    },

    // Rsbuild parses @nuxt/content's virtual components template as JavaScript, so drop the only TS annotations.
    ready: (nuxt) => {
      if (invalidTopicReferences.length) {
        throw new Error(`Invalid topic references:\n${invalidTopicReferences.join('\n')}`)
      }
      clientDir = join(nuxt.options.buildDir, 'dist/client')
      const template = nuxt.options.build.templates.find((t) => t.filename === 'content/components.ts')
      const getContents = template?.getContents
      if (template && typeof getContents === 'function') {
        template.getContents = async (context) => {
          const base = resolve(context.nuxt.options.buildDir, 'content')
          return (await getContents(context))
            .replaceAll(': string[]', '')
            .replaceAll(/(import\(")(\.[^"]+)("\))/g, (_, start, path, end) => `${start}${resolve(base, path)}${end}`)
        }
      }
    },
  },

  modules: [
    '@nuxt/test-utils/module',
    'nuxt-content-twoslash',
    '@nuxt/content',
    '@nuxt/image',
    '@nuxtjs/color-mode',
    '@nuxt/fonts',
    '@vueuse/nuxt',
    '@graficos/nuxt-comments',
    function nitroV2Compat(_options, nuxt) {
      nuxt.hook('nitro:config', (config) => {
        // @nuxtjs/color-mode still uses Nitro v2's externals.inline.
        const externals = (config as { externals?: { inline?: string[] } }).externals
        if (externals && Object.keys(externals).every((key) => key === 'inline')) {
          config.noExternals = [
            ...(Array.isArray(config.noExternals) ? config.noExternals : []),
            ...(externals.inline ?? []),
          ]
          delete (config as { externals?: unknown }).externals
          delete (nuxt.options.nitro as { externals?: unknown }).externals
        }
      })
    },
  ],

  comments: {
    components: { prefix: '' },
    reactions: { enabled: true, types: ['like'] },
  },

  content: {
    build: {
      markdown: {
        highlight: {
          theme: {
            default: lightCodeTheme,
            dark: 'github-dark-high-contrast',
          },
          langs: ['diff', 'json', 'js', 'ts', 'html', 'css', 'vue', 'shell', 'mdc', 'md', 'yaml', 'bash', 'ps1'],
        },
      },
    },
  },

  fonts: {
    provider: 'google',
    defaults: {
      weights: [100, 400, 600, 700, 900],
      styles: ['italic', 'normal'],
      subsets: ['latin'],
    },
    families: [
      { name: 'Montserrat', weights: ['900'], styles: ['italic'] },
      { name: 'IBM Plex Mono' },
      { name: 'IBM Plex Sans' },
    ],
  },
})
