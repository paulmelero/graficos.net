#!/usr/bin/env node
// Renders every Open Graph image locally with satori, @resvg/resvg-js and sharp,
// matching the graficos.net brand assets (corbeau canvas, dashed often-orange
// frame, mark on the right). Images are committed; run with `pnpm og`.

import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { Resvg } from '@resvg/resvg-js'
import satori from 'satori'
import sharp from 'sharp'

import { collectionCategories } from '../app/config/collections.ts'
import { OG_IMAGE_HEIGHT, OG_IMAGE_WIDTH, ogImages, ogStaticCards } from '../app/config/og.ts'

const __dirname = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(__dirname, '..')
const CONTENT_DIR = resolve(repoRoot, 'content')
const PUBLIC_DIR = resolve(repoRoot, 'public')
const LOGO_DIR = resolve(repoRoot, 'app/assets/images/logo')

const COLORS = {
  corbeau: '#13131C',
  darkAges: '#9698A3',
  oftenOrange: '#FF714E',
  perfectWhite: '#F0EEEE',
}

// ── Fonts ─────────────────────────────────────────────────────────────────
async function loadFont(relPath, label) {
  try {
    return await readFile(resolve(repoRoot, relPath))
  } catch {
    console.error(`Missing ${label} font at ${relPath} — run pnpm install first.`)
    process.exit(1)
  }
}

const [mono, monoBold, sans, sansBold, display] = await Promise.all([
  loadFont('node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff', 'IBM Plex Mono'),
  loadFont('node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff', 'IBM Plex Mono'),
  loadFont('node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff', 'IBM Plex Sans'),
  loadFont('node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff', 'IBM Plex Sans'),
  loadFont('node_modules/@fontsource/montserrat/files/montserrat-latin-900-italic.woff', 'Montserrat'),
])

const fonts = [
  { name: 'IBM Plex Mono', data: mono, weight: 400, style: 'normal' },
  { name: 'IBM Plex Mono', data: monoBold, weight: 600, style: 'normal' },
  { name: 'IBM Plex Sans', data: sans, weight: 400, style: 'normal' },
  { name: 'IBM Plex Sans', data: sansBold, weight: 600, style: 'normal' },
  { name: 'Montserrat', data: display, weight: 900, style: 'italic' },
]

// ── Brand images ──────────────────────────────────────────────────────────
async function brandImage(file, height) {
  const svg = await readFile(resolve(LOGO_DIR, file))
  const png = await sharp(svg).resize({ height }).png().toBuffer()
  const { width } = await sharp(png).metadata()
  return {
    src: `data:image/png;base64,${png.toString('base64')}`,
    width,
    height,
  }
}

const mark = await brandImage('graficos-mark.svg', 210)
const wordmark = await brandImage('graficos-wordmark-white.svg', 44)

// ── Frontmatter parser ────────────────────────────────────────────────────
// Handles the simple scalar, folded block and list fields used in content.
function parseScalar(raw) {
  const value = raw.trim()
  if ((value.startsWith("'") && value.endsWith("'")) || (value.startsWith('"') && value.endsWith('"'))) {
    return value.slice(1, -1)
  }
  return value
}

function parseFrontmatter(md) {
  const match = md.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match) return {}

  const out = {}
  let key = null
  let mode = null
  let buffer = []

  const flush = () => {
    if (!key) return
    if (mode === 'block') out[key] = buffer.join(' ').trim()
    if (mode === 'pending') out[key] = ''
    key = null
    mode = null
    buffer = []
  }

  for (const line of match[1].split(/\r?\n/)) {
    if (mode && /^\s+/.test(line)) {
      const trimmed = line.trim()
      if (mode === 'pending') {
        mode = trimmed.startsWith('- ') ? 'array' : 'block'
        out[key] = []
      }
      if (mode === 'array') {
        if (trimmed.startsWith('- ')) out[key].push(parseScalar(trimmed.slice(2)))
      } else if (trimmed) {
        buffer.push(trimmed)
      }
      continue
    }

    if (mode && line.trim() !== '') flush()

    const field = line.match(/^([\w-]+):\s*(.*)$/)
    if (!field) continue
    flush()

    const [, fieldKey, raw] = field
    const value = raw.trim()
    if (value === '') {
      key = fieldKey
      mode = 'pending'
    } else if (['>-', '>', '|', '|-'].includes(value)) {
      key = fieldKey
      mode = 'block'
    } else if (value.startsWith('[') && value.endsWith(']')) {
      out[fieldKey] = value.slice(1, -1).split(',').map(parseScalar).filter(Boolean)
    } else {
      out[fieldKey] = parseScalar(value)
    }
  }

  flush()
  return out
}

const cleanText = (value = '') =>
  String(value)
    .replace(/`/g, '')
    .replace(/\*\*/g, '')
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .replace(/\s+/g, ' ')
    .trim()

// ── Card template ─────────────────────────────────────────────────────────
const titleFontSize = (title) => {
  if (title.length <= 28) return 68
  if (title.length <= 48) return 58
  if (title.length <= 72) return 50
  return 44
}

function createCard({ eyebrow, title, description, meta }) {
  const fontSize = titleFontSize(title)

  return {
    type: 'div',
    props: {
      style: {
        width: `${OG_IMAGE_WIDTH}px`,
        height: `${OG_IMAGE_HEIGHT}px`,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        boxSizing: 'border-box',
        padding: '86px 104px 74px',
        background: COLORS.corbeau,
        color: COLORS.perfectWhite,
        fontFamily: 'IBM Plex Sans',
      },
      children: [
        // Dashed frame, matching the published brand card
        {
          type: 'div',
          props: {
            style: {
              position: 'absolute',
              top: '34px',
              left: '34px',
              right: '34px',
              bottom: '34px',
              border: `2px dashed ${COLORS.oftenOrange}`,
            },
          },
        },
        // Section eyebrow
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              alignItems: 'center',
              fontFamily: 'IBM Plex Mono',
              fontWeight: 400,
              fontSize: '19px',
              lineHeight: 1,
              letterSpacing: '3px',
              color: COLORS.oftenOrange,
            },
            children: eyebrow,
          },
        },
        // Title + description on the left, mark on the right
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              flex: 1,
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '28px',
              padding: '24px 0',
            },
            children: [
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '22px',
                    maxWidth: '700px',
                  },
                  children: [
                    {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          fontFamily: 'Montserrat',
                          fontWeight: 900,
                          fontStyle: 'italic',
                          fontSize: `${fontSize}px`,
                          lineHeight: 1.08,
                          color: COLORS.perfectWhite,
                        },
                        children: title,
                      },
                    },
                    description && {
                      type: 'div',
                      props: {
                        style: {
                          display: 'flex',
                          fontFamily: 'IBM Plex Sans',
                          fontWeight: 400,
                          fontSize: '26px',
                          lineHeight: 1.45,
                          color: COLORS.darkAges,
                          lineClamp: 3,
                          overflow: 'hidden',
                        },
                        children: description,
                      },
                    },
                  ].filter(Boolean),
                },
              },
              {
                type: 'img',
                props: {
                  src: mark.src,
                  width: mark.width,
                  height: mark.height,
                  style: { flexShrink: 0 },
                },
              },
            ],
          },
        },
        // Footer: wordmark + tagline
        {
          type: 'div',
          props: {
            style: {
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            },
            children: [
              {
                type: 'img',
                props: {
                  src: wordmark.src,
                  width: wordmark.width,
                  height: wordmark.height,
                },
              },
              {
                type: 'div',
                props: {
                  style: {
                    display: 'flex',
                    fontFamily: 'IBM Plex Mono',
                    fontSize: '17px',
                    letterSpacing: '1.5px',
                    color: COLORS.darkAges,
                  },
                  children: meta ?? 'graficos.net · human | engineer',
                },
              },
            ],
          },
        },
      ],
    },
  }
}

// ── Collect cards ─────────────────────────────────────────────────────────
const cards = new Map()
for (const card of ogStaticCards) cards.set(card.image, card)

async function readMarkdownFiles(collection) {
  const dir = resolve(CONTENT_DIR, collection)
  const files = (await readdir(dir)).filter((file) => file.endsWith('.md')).sort()
  return Promise.all(
    files.map(async (file) => ({
      slug: file.slice(0, -3),
      frontmatter: parseFrontmatter(await readFile(resolve(dir, file), 'utf8')),
    }))
  )
}

// Blog posts + tags
const tagLabels = new Map()
for (const { slug, frontmatter } of await readMarkdownFiles('blog')) {
  if (!frontmatter.title) continue
  cards.set(ogImages.blogPost(slug), {
    image: ogImages.blogPost(slug),
    eyebrow: 'GRAFICOS.NET · BLOG',
    title: cleanText(frontmatter.title),
    description: cleanText(frontmatter.description || frontmatter.summary),
    meta: frontmatter.date ? `${frontmatter.date} · graficos.net` : undefined,
  })

  for (const tag of Array.isArray(frontmatter.tags) ? frontmatter.tags : []) {
    const key = tag.toLowerCase()
    if (!key) continue
    const entry = tagLabels.get(key) ?? { label: tag, upper: false }
    if (!entry.upper && /[A-Z]/.test(tag)) {
      entry.label = tag
      entry.upper = true
    }
    tagLabels.set(key, entry)
  }
}

for (const [key, { label }] of tagLabels) {
  cards.set(ogImages.blogTag(key), {
    image: ogImages.blogTag(key),
    eyebrow: 'GRAFICOS.NET · BLOG · TAG',
    title: cleanText(label),
    description: `Blog posts on "${cleanText(label)}" by Paul Melero. Web Engineer located in Spain.`,
  })
}

// Newsletter drops
for (const { slug, frontmatter } of await readMarkdownFiles('newsletter')) {
  if (!frontmatter.title || frontmatter.draft === 'true') continue
  cards.set(ogImages.newsletterDrop(slug), {
    image: ogImages.newsletterDrop(slug),
    eyebrow: 'GRAFICOZZ · DROP',
    title: cleanText(frontmatter.title),
    description: cleanText(frontmatter.subject || frontmatter.summary),
    meta: frontmatter.date ? `${frontmatter.date} · graficos.net` : undefined,
  })
}

// Topics
for (const { slug, frontmatter } of await readMarkdownFiles('topics')) {
  if (!frontmatter.title) continue
  cards.set(ogImages.topic(slug), {
    image: ogImages.topic(slug),
    eyebrow: 'GRAFICOS.NET · TOPICS',
    title: cleanText(frontmatter.title),
    description: cleanText(frontmatter.description),
  })
}

// Collection categories
for (const category of collectionCategories) {
  cards.set(ogImages.collectionCategory(category.slug), {
    image: ogImages.collectionCategory(category.slug),
    eyebrow: 'GRAFICOS.NET · COLLECTIONS',
    title: cleanText(category.label),
    description: `A collection of ${category.label.toLowerCase()} discovered by Paul Melero.`,
  })
}

// Open source projects
for (const { slug, frontmatter } of await readMarkdownFiles('openSource')) {
  if (!frontmatter.title) continue
  cards.set(ogImages.openSourceProject(slug), {
    image: ogImages.openSourceProject(slug),
    eyebrow: 'GRAFICOS.NET · OPEN SOURCE',
    title: cleanText(frontmatter.title),
    description: cleanText(frontmatter.description || frontmatter.summary),
    meta: frontmatter.yearCreated ? `${frontmatter.yearCreated} · graficos.net` : undefined,
  })
}

// Slash pages
for (const { slug, frontmatter } of await readMarkdownFiles('slashes')) {
  cards.set(ogImages.slash(slug), {
    image: ogImages.slash(slug),
    eyebrow: 'GRAFICOS.NET · SLASHES',
    title: slug.charAt(0).toUpperCase() + slug.slice(1),
    description: cleanText(frontmatter.description || 'Slash page of graficos.net.'),
  })
}

// ── Render ────────────────────────────────────────────────────────────────
for (const card of cards.values()) {
  const svg = await satori(createCard(card), {
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    fonts,
  })
  const png = new Resvg(svg).render().asPng()
  const outPath = resolve(PUBLIC_DIR, card.image.replace(/^\/+/, ''))
  await mkdir(dirname(outPath), { recursive: true })
  await writeFile(outPath, png)
  console.log(`✔ ${outPath}`)
}

console.log(`Rendered ${cards.size} Open Graph images.`)
