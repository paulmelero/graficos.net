# Topics

Topics connect content across the site: articles (`content/blog`), newsletter drops
(`content/newsletter`) and collections (`content/collections`). They are editorial and
deliberately flat — no automatic tagging.

## Create a topic

Add a Markdown file in `content/topics/`. The filename is the canonical slug:

```
content/topics/browser-computing.md
```

```yaml
---
title: Browser-based computing
description: What becomes possible when operating systems run in the browser.
group: infrastructure
related:
  - webassembly
  - containers
---
```

- `title`, `description`: required.
- `group`: `web-development`, `infrastructure`, `design-creativity` or `open-web`.
  Topics without a group appear under "More topics" in `/topics`.
- `related`: curated topic slugs. Invalid or unknown slugs fail the content build.
- The slug is always derived from the filename, never repeated in frontmatter.

## Tag content

Add an optional `topics` list (canonical topic slugs) to blog posts, newsletter
drops and collections:

```yaml
topics:
  - browser-computing
  - open-source
```

Duplicate or unknown topic slugs fail the build through the Nuxt Content
`content:file:afterParse` hook in `nuxt.config.ts`. Draft newsletter drops
(`draft: true`) never appear on topic pages or in feeds.

## Generated pages and feeds

- `/topics` — grouped directory with entry counts.
- `/topics/[slug]` — aggregated landing page (Newsletter Drops, Collections,
  Blog posts) with related topics, canonical metadata and RSS autodiscovery.
- `/feed.xml` — RSS 2.0 feed for all published content.
- `/topics/[slug]/feed.xml` — RSS 2.0 feed for one topic.

Topic pages and feeds are prerendered from the slugs in `content/topics/`
(`nuxt.config.ts`). Keep files there when adding a topic; the next build picks them up.
The existing `/feed` Atom route is kept for compatibility.
