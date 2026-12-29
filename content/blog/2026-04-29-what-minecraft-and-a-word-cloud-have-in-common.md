---
lang: EN
title: 'The Algorithm Behind Procedural Games Like Minecraft — Applied to UI Development'
date: 2026-04-29
modifiedDate: 2026-06-15
thumbnail: /images/uploads/grid-desktop.png
tags:
  - Algorithm
  - SVG
  - Computer Science
  - Computer Graphics
  - Procedural Generation
  - Game Development
  - Web Development
  - Mathematics
  - TypeScript
topics:
  - creative-coding
  - typescript
description: "How a grid, a seeded PRNG, and a 50-year-old bin-packing heuristic power both Minecraft's infinite worlds and a simple SVG word cloud — and why that's not a coincidence."
summary: "How a grid, a seeded PRNG, and a 50-year-old bin-packing heuristic power both Minecraft's infinite worlds and a simple SVG word cloud — and why that's not a coincidence."
---

## What do Minecraft's infinite worlds and the word cloud on this homepage have in common?

More than you'd think. They both rely on the same fundamental recipe: **a grid of discrete cells, a seeded pseudo-random number generator, and the guarantee that each cell can only be claimed by one "occupant".**

In Minecraft, a 64-bit seed initializes a PRNG (pseudo-random number generator) that feeds into layers of [Perlin noise](https://en.wikipedia.org/wiki/Perlin_noise) — the gradient noise algorithm Ken Perlin invented in 1983. The noise function generates terrain heights, biome boundaries, cave systems, all deterministically. Same seed, same world, every time. In my word cloud, a 32-bit seed drives label placement across an SVG viewport. Same seed, same layout, meaning the same words are placed in the same positions on server and client. The scale is comically different. The principle is identical.

This post is about how I (with the help of some LLMs, of course) built that word cloud — and the surprising amount of computer science history packed into ~150 lines of TypeScript.

## What went wrong before

Previous versions of this component used a brute-force approach: scatter labels at random positions, then check each new label against every already-placed one for overlap. When a collision was detected, retry up to 12 times with a random offset. If all retries failed, give up and place the label anyway — accepting the overlap.

The [code looked like this](https://github.com/paulmelero/graficos.net/blob/a2c7f4456c7b13a26594f1e7ae5ec601a2141206/app/components/home/SkillsAndInterests/components/WordsCloud.vue#L260-L310):

```ts
while (attempt < maxAttempts && !position) {
  const offsetX = (rng() - 0.5) * cellWidth * 0.4
  const offsetY = (rng() - 0.5) * cellHeight * 0.4
  const x = clamp(cell.x + offsetX, halfWidth, viewBox.width - halfWidth)
  const y = clamp(cell.y + offsetY, halfHeight, viewBox.height - halfHeight)

  // O(n) — check against EVERY placed label
  const overlaps = placed.some((item) => checkBoxOverlap(item, { x, y, halfWidth, halfHeight }))

  if (!overlaps) {
    position = { label, x, y }
    placed.push({ x, y, halfWidth, halfHeight })
  }

  attempt += 1
}

// All retries exhausted — place it anyway, overlap or not
if (!position) {
  positions.push({ label, x: someX, y: fallbackY })
}
```

Two problems. First, overlap detection was **O(n)** per attempt — each new label was checked against the full list of already-placed labels. With 24 labels and up to 12 retries each, that's up to 288 × 24 = 6,912 bounding-box comparisons. Second, and worse, **it couldn't guarantee overlap-free placement**. After 12 failed attempts, labels were placed regardless. Overlaps happened, especially on narrow viewports where space was tight.

Several [iterations](https://github.com/paulmelero/graficos.net/commit/19e623bff1c09199e2f1958b214e0fd6493a424e) tried to fix edge cases — different retry strategies, adjusted padding, responsive tweaks — but the fundamental approach was **flawed**. You can't guarantee non-overlap through "retry-and-hope".

## A matrix of cells: the grid

The journey to the fix led me to discover a lot of computer science history and interesting math concepts. Then I found out that those concepts were used in most procedural games and it has other common applications you use everyday.

The viewport is divided into a **24-column matrix of cells**:

```ts
const GRID_COLS = 24
const cellWidth = viewBox.width / GRID_COLS
const cellHeight = metrics.fontSize + metrics.collisionPaddingY * 2
```

Each label occupies exactly **one row** but spans as many **columns** as its text width requires — a short word like `"Maths"` might take 3 columns, while `"Open Source Contribution"` might take 8.

The grid is stored as a flat `Uint8Array` — `0` for free, `1` for occupied to make it as space-efficient as possible:

```ts
let grid = new Uint8Array(currentRows * GRID_COLS)
```

When a label claims its cells, those cells are marked as occupied. Checking whether a label fits is a tight loop:

```ts
for (let y = 0; y < item.rowsNeeded && !overlaps; y++) {
  const rowOffset = (r + y) * GRID_COLS
  for (let x = 0; x < item.colsNeeded; x++) {
    if (grid[rowOffset + c + x] === 1) {
      overlaps = true
      break
    }
  }
}
```

Here `r` and `c` are the candidate row and column where we're trying to place the label. The outer loop walks through the rows the label would occupy (`item.rowsNeeded`, equal to 1 in this case), and the inner loop walks through its columns (`item.colsNeeded`, which depends on text width). For each cell, we compute a flat index into the `Uint8Array` — `rowOffset + c + x` — and check if it's already taken. If any cell is `1`, we bail out early and try the next candidate position.

No `getBoundingClientRect` calculations. No nearest neighbor lookups. Just array lookups — **O(1)** per cell.

This is the same data structure that roboticists Hans Moravec and Alberto Elfes [introduced in 1985](https://www.ri.cmu.edu/publications/high-resolution-maps-from-wide-angle-sonar/) as **occupancy grids**: split an environment into cells, mark each as free or occupied. What works for a robot navigating a room works for labels navigating an SVG.

<figure>
  <img src="/images/uploads/grid-desktop.png" alt="Grid overlay on the desktop word cloud, showing the 24-column cell structure" loading="lazy">
  <figcaption>
    This image shows a (debug-only) grid overlay on the desktop word cloud, showing the 24-column cell structure.
  </figcaption>
</figure>

## How cells are ranked: 🔊 noise, 🌱 seeds, and 🎮 Minecraft

The grid solves _collision detection_, but you still need a strategy for _where_ to place each label. Scanning left-to-right, top-to-bottom would pack labels into the top-left corner. You need something that looks random but is actually deterministic.

Minecraft, and similar procedural games, face the same problem — at a vastly larger scale. A world seed initializes a PRNG (pseudo-random number generator) that feeds into layers of [Perlin noise](https://en.wikipedia.org/wiki/Perlin_noise). That noise function generates terrain heights, biome boundaries, cave systems, all **deterministically**. Same seed, same world, every time. Instead of storing every single square meter of the world, they store a seed and a PRNG that generates the world on the fly. If the PRNG is seeded with the same seed, the world will be the same every time.

The word cloud component uses a simpler version of the same idea. 💡 A [Mulberry32](https://gist.github.com/tommyettinger/46a874533244883189143505d203312c) PRNG (by Tommy Ettinger) generates a deterministic sequence from a seed:

```ts
function mulberry32(seed: number) {
  let a = seed
  return () => {
    let t = (a += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
```

The bitwise operations (`^`, `>>>`, `Math.imul`) look cryptic, but they're doing something simple: scrambling the state thoroughly enough that consecutive outputs _look_ unrelated, even though each one is fully determined by the previous. The constant `0x6d2b79f5` advances the state by a fixed step (a [Weyl sequence](https://en.wikipedia.org/wiki/Weyl_sequence)), and the XOR-shift-multiply passes mix the bits so that small changes in state produce large changes in output. The final `>>> 0` coerces the result to an unsigned 32-bit integer, and dividing by `2³² = 4294967296` maps it to a float between 0 and 1. Wow. The whole thing is 8 lines, has zero dependencies, and is fast enough that it adds no measurable overhead. That's why I chose it over heavier alternatives.

With a seeded PRNG (pseudo-random number generator) in hand, the next question is: how do we use it to decide _where_ each label goes? The answer is **ranking**. Assigning each grid cell a score, then trying cells in score order. The score determines which cells are "preferred," and the PRNG makes those preferences look random while staying deterministic. But purely random ranking has a subtle aesthetic problem: it produces a flat, uniform cloud with no focal point.

## Even distribution: from uniform to a focal point

Ranking cells by a purely random value gives every cell an equal chance of being picked first, so the labels land **uniformly** across the viewport. It does not favour the edges — each cell is exactly as likely as any other. I originally wrote the opposite here; the disk point picking problem I cited actually says [the reverse of what I claimed in a previous version of this article](https://mathworld.wolfram.com/DiskPointPicking.html), so let me set the record straight.

To sample points uniformly in a disk, picking a random angle and a random radius is **wrong**: it clusters points near the **center**. The area element is `dA = 2πr dr`, so the outer rings — being larger — are under-sampled relative to their area. The fix is `r = R√u`. In other words, naive randomness errs toward the center, not the edge. A uniform grid of cells is already the corrected version of that: the cells have equal area, so ranking them randomly is like drawing equal-area rings — exactly uniform, no edge bias.

What uniform coverage _does_ lack is a **focal point**. A rectangle has more area away from its center, so an even spread reads as a diffuse field rather than a single mass. The word cloud therefore uses a simple blend — each cell gets a **rank** that mixes a small (30%) radial bias with a dominant (70%) random term extracted from the PRNG (again, no `Math.random()`):

```ts
const rank = normDist * 0.3 + rng() * 0.7
```

The 30% radial term gives center cells a deliberate advantage, pulling the mass inward; the 70% random term keeps it from collapsing into a dense bullseye. The result reads as a single visual mass rather than a flat field or an obvious bullseye. Cells are sorted by rank, and labels are placed "largest first". This is something an LLM (I don't get paid to say which one 😅) suggested after I explained the problem to it, since it's a common problem in "packing algorithms".

```ts
items.sort((a, b) => b.colsNeeded * b.rowsNeeded - a.colsNeeded * a.rowsNeeded)
```

Big labels claim cells while the grid is mostly empty. Small labels fill the gaps → **No retries needed**. 👍🏽

## Seeding for SSR-friendliness

This matters beyond aesthetics. You might have noticed that I am not relying on JavaScript's `Math.random()` to generate random numbers or even the `crypto` JS Object for that matter. This is because `Math.random()` can't accept a seed — it's automatically seeded by the runtime. In a server-side rendering framework like Vue/Nuxt, the server renders the HTML first, then the client hydrates it. If both call `Math.random()`, they produce different sequences, and the layout shifts on hydration. I could have used [Vue's `useId`](https://vuejs.org/api/composition-api-helpers.html#useid) to generate a unique seed for each client, but I opted to explore a solution that didn't tied the logic of something purely related to graphics to the framework itself.

A seeded PRNG eliminates the hydration mismatch problem entirely. Same seed on server and client, same sequence, same layout. Zero hydration mismatch, zero layout shift. The word cloud is effectively a **pure function** from seed to SVG.

This trick, often used in game development to save memory and compute resources, is used to generate graphics that feel random but are actually deterministic (even during the hydration process) on the Web and stay highly performant. How cool is that?

## Jitter: adding a bit of randomness to the rigid layout

With labels placed in grid cells, the layout is overlap-free but rigid. Labels on the same row share an exact y-coordinate, and their decorative underlines merge into a visible horizontal band.

The fix is **jitter**: a small random vertical offset within each cell's bounds.

```ts
const maxJitter = Math.min(metrics.verticalJitter, (cellHeight - metrics.fontSize) / 2)
const jitterY = maxJitter > 0 ? (rng() - 0.5) * 2 * maxJitter : 0
```

The offset is capped to half the slack between the glyph and the cell edge. Since each label _owns_ its cells, any displacement within those bounds **cannot** perturb a neighbor. You get the warmth of randomness with zero risk of overlap.

![Grid overlay on the mobile word cloud, showing vertical jitter within cells](/images/uploads/grid-mobile.png)

## Dodecahedron, videos, and labels category

In case you didn't notice, the word cloud in [the homepage](/) is not the only thing in this section. There's a Three.js-powered dodecahedron and a video (actually three videos) playing over it.

I think that alone deserves a future post. But I also wanted to mention that, to me, this sections is more personal than it seems. The three videos and the three labels categories are a reflection of my interests and hobbies:

- Video 1: "Art"
- Video 2: "Nature"
- Video 3: "Programming"

Some of the labels are used in 1 or 2 categories, some are used in all three.

The dodecahedron for me, represents a the poly-facetted individual that I consider myself to be, this is why I chose it for this section. And the implemeentation of the word cloud is a combination of 2 of my passions and interests: web development and mathematics.

## An honest correction: cells aren't pixels

_Update (June 2026)._ I called this layout "solid as a rock," and at the grid level it is — two labels can never claim the same cell. But I kept noticing overlapping words anyway, especially on narrow viewports. The grid was keeping its promise; I'd just been measuring the wrong thing.

Here's the crack. To decide how many **columns** a label reserves, the code estimated its width as `label.length * averageCharWidth`, with `averageCharWidth` hand-tuned to a small constant (`6.5`–`7`). That estimate was **too low**. The browser paints the real glyphs, not my estimate — and the real glyphs were wider than the cells I'd reserved for them. So the grid guaranteed non-overlap _in cells_ while the rendered text spilled past those cells _in pixels_. On a 500px-wide mobile viewport, two long labels like `Open Source Contribution` and `AI & Machine Learning` each "fit" in ~11 columns, so the grid placed both on one row — but their rendered widths summed to more than the viewport. No placement strategy can save a row that was over-packed in the first place.

The fix turned out to be embarrassingly clean, and it was hiding in the font choice. The cloud is set in **IBM Plex Mono** — a _monospace_ face. Every glyph in a monospace font advances by the exact same amount: `0.6em`. So there's nothing to estimate. The real rendered width _is_:

```ts
const MONO_CHAR_RATIO = 0.6
const renderWidth = label.length * fontSize * MONO_CHAR_RATIO + extraLineWidth
```

That single line replaces the fuzzy `averageCharWidth` guess with the precise value the browser will actually use. Now the columns a label reserves match the pixels it paints — **cells and pixels finally agree** — and the grid stops over-packing rows. As a bonus, this is still a pure function of the seed and the font metrics, so it stays SSR-deterministic with zero layout shift. It even let me delete the client-side `getBBox()` measurement I'd been using to "correct" widths after render: for a monospace font, there's nothing to correct.

One more touch. Once a row _can_ hold its labels without overlap, I wanted them to breathe. So when two or more labels share a row, they're now **justified** across the viewport with equal gaps — pushed out toward the sides instead of huddling together. Single-label rows keep their organic, off-center placement so the cloud still reads as a focal-point mass rather than a set of justified lines. The spreading is, again, pure geometry over deterministic widths: same result on server and client.

The lesson I keep relearning: a guarantee is only as good as the quantity it's defined over. "No two labels share a cell" was true the whole time. It just wasn't the promise I actually needed — which was "no two labels share a pixel."

## Why it works: determinism inside stochasticity

> Why can something randomly placed be _guaranteed_ not to overlap with its neighbors?

Thanks to the grid! Each cell is either free or occupied. A label claims its cells atomically. No two labels can share a cell. The randomness only determines _which_ free cell is chosen — not whether collision might occur.

This is the same principle behind seemingly unrelated ideas.

- **Hash maps** guarantee O(1) lookup because each key hashes to exactly one bucket.
- **Mutex locks** guarantee thread safety because only one thread can hold the lock.
- **Cellular automata** produce complex emergent behavior from simple rules applied to a grid of cells with exclusive state.

In all cases, the power comes from **discretization**: continuous, messy reality is projected onto a finite set of slots, and slot ownership is non-negotiable. We go from a continuous space to a discrete one, from Real Numbers to Integers.

There's something philosophically satisfying about it too 😊. We tend to think of "random" and "guaranteed" as opposites. But a seeded PRNG is _deterministic_ — it's a pure function from seed to sequence. What _looks_ stochastic or "random" is actually as predictable as a hardcoded sequence. The word cloud's layout feels organic and alive, but it was fully _determined_ the moment the seed was chosen. Every label's position was already decided before the first pixel was painted on screen.

When it comes to the intersection of randomness and determinism, I can't help to get a bit philosophical!

Procedural generated worlds, like Minecraft's, feel infinite and surprising. In a sense, they are. But they are also deterministic consequences of a simple number or a repeatable experiment.

The word cloud is around 150 lines of TypeScript. No physics engine, no iterative solver, no external library. Simpler than the [previous version](https://github.com/paulmelero/graficos.net/commit/a2c7f4456c7b13a26594f1e7ae5ec601a2141206) that couldn't guarantee overlap prevention.

Aand I'm just super proud of it because of how simplistic it is, providing a SSR-friendly and performant solution that is as solid as a rock, and also I'm proud of having learned so much while building it. So much so, that I wanted to share it with you. 💚
