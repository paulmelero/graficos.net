<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script lang="ts" setup>
import pkg from '../package.json'
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH, ogImages } from './config/og'

const APP_NAME = 'graficos.net'
const APP_URL = 'https://graficos.net' // do not end it in slash
const APP_COVER_IMG = ogImages.home
const APP_COVER_URL = APP_URL + APP_COVER_IMG
const APP_COVER_ALT = `${APP_NAME} — Paul Melero, Web Engineer`

useHead({
  htmlAttrs: {
    lang: 'en',
  },
  titleTemplate: (titleChunk) => {
    return titleChunk ? `${titleChunk} - graficos.net` : 'graficos.net'
  },
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { name: 'description', content: pkg.description },
    { name: 'apple-mobile-web-app-title', content: APP_NAME },
    // Social OG
    { property: 'og:type', content: 'profile' },
    { property: 'og:title', content: APP_NAME },
    { property: 'og:site_name', content: APP_NAME },
    { property: 'og:url', content: APP_URL },
    { property: 'og:description', content: pkg.description },
    { property: 'og:image', content: APP_COVER_URL },
    { property: 'og:image:type', content: 'image/png' },
    { property: 'og:image:width', content: String(OG_IMAGE_WIDTH) },
    { property: 'og:image:height', content: String(OG_IMAGE_HEIGHT) },
    { property: 'og:image:alt', content: APP_COVER_ALT },
    { property: 'profile:first_name', content: 'Paul' },
    { property: 'profile:last_name', content: 'Melero' },
    // Twitter
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:site', content: '@paul_melero' },
    { name: 'twitter:title', content: APP_NAME },
    { name: 'twitter:description', content: pkg.description },
    { name: 'twitter:image', content: APP_COVER_URL },
    { name: 'twitter:image:alt', content: APP_COVER_ALT },
    // Search engines
    { name: 'image', content: APP_COVER_URL },
    // Google
    { name: 'google-site-verification', content: 'i9WbOFWpz5buDSxx-_jC7DjtnD8Xrin3p2lPHhBOlkM' },
    { name: 'theme-color', content: '#FF714E' },
  ],
  link: [
    // @ts-expect-error unhead v3 does not type the non-standard `publisher` rel
    { rel: 'publisher', href: APP_URL },
    // Favicons
    { rel: 'icon', href: '/favicon.ico' },
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
    { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/favicon-96x96.png' },
    { rel: 'shortcut icon', href: '/favicon.ico' },

    { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },

    { rel: 'manifest', href: '/site.webmanifest' },

    { rel: 'mask-icon', href: '/safari-pinned-tab.svg', color: '#FF714E' },

    // Feeds
    { rel: 'alternate', type: 'application/rss+xml', title: 'graficos.net', href: '/feed.xml' },

    // Webmention
    { rel: 'webmention', href: 'https://webmention.io/graficos.net/webmention' },
    { rel: 'pingback', href: 'https://webmention.io/graficos.net/xmlrpc' },
    // preconnect
    { rel: 'preconnect', href: 'https://storage.googleapis.com/', crossorigin: 'anonymous' },
    { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: 'anonymous' },
  ],
})
</script>
