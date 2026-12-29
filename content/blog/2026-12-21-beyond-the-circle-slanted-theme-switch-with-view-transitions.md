---
lang: EN
title: 'Beyond the Circle: A Slanted Theme Switch with View Transitions'
date: 2026-12-21
thumbnail: /images/uploads/theme-transition.png
tags:
  - Web Development
  - CSS
  - View Transitions API
  - Nuxt
  - Animation
topics:
  - css
  - web-apis
  - nuxt
  - animation
description: 'How graficos.net swaps themes with a full-page slanted wipe instead of the usual circular reveal — and why freezing CSS transitions matters.'
summary: 'How graficos.net swaps themes with a full-page slanted wipe instead of the usual circular reveal — and why freezing CSS transitions matters.'
---

I recently redesigned the colour system on this site, and the theme switch was the last rough edge. Individual `transition-colors` Tailwind classes meant the header changed at one speed, the cards at another, and the page background somewhere in between. It never felt like one action. And adding them everywhere or globally in the page felt backwards.

The fix is the View Transitions API: the browser captures the old page, applies the theme change, captures the new page, and animates between the two snapshots. It is the same API behind the popular full-page circular reveal, where a `clip-path: circle()` expands from the button you clicked. Akash Hamirwasia has a great write-up of that technique in [Full-page theme toggle animation with View Transitions API](https://akashhamirwasia.com/blog/full-page-theme-toggle-animation-with-view-transitions-api/).

I like that effect, but a circle is not a shape I reuse a lot in [graficos.net](https://graficos.net/). The site already leans on slanted, angular shapes and an italic headings, so I wanted the new theme to sweep in along a diagonal edge instead.

## A slanted wipe

The theme control sits in the top-right corner of the header. When you click it, the new palette enters from that corner and wipes toward the bottom-left, with a leading edge tilted by about 18% of the viewport width. The whole thing takes 560ms.

The effect is just an animated `clip-path: polygon()` on the new snapshot:

```css
@keyframes theme-reveal {
  from {
    clip-path: polygon(100% 0%, 100% 0%, 100% 100%, 118% 100%);
  }
  to {
    clip-path: polygon(-18% 0%, 100% 0%, 100% 100%, 0% 100%);
  }
}
```

Both keyframes have four points. Animating between them slides the edge across the screen while keeping the same tilt, and the old snapshot stays still underneath. No fade, no crossfade, no muddy halfway colors.

## The catch: transitions fight snapshots

The first version looked fine until I watched closely. Elements with `transition-colors` were still mid-transition when the browser captured the new snapshot, so some cards showed the wrong intermediate colour until the animation finished.

The fix is to pause every CSS transition while the theme classes change. I inject a temporary style rule (`transition: none !important`), update the colour mode, wait two `nextTick()`s for Vue and the `color-mode` plugin to finish updating the DOM, force a reflow, and remove the rule. Only then does the browser take the new snapshot, with every element already in its final palette.

Nuxt's [`@nuxtjs/color-mode`](https://color-mode.nuxtjs.org/usage/configuration#disabletransition) module has a `disableTransition` option that does something similar, and I enabled it too. However, it only disables transitions during the module's own `light`/`dark` class swap. Vue-rendered changes, such as the theme switcher pill's position and colours, land a tick later, so I still need my own wider freeze around the whole update.

Once the snapshots handled the theme change, the per-element `transition-colors` utilities I had added just for it (on cards and the header logo link) became redundant, so I removed them. Browsers without View Transitions, and visitors who prefer reduced motion, get an instant switch; keeping those classes only for the fallback would bring back the mismatched pacing for no benefit. Transitions that exist for hover or focus feedback stay.

Other details worth keeping:

- The animation is scoped with a temporary `data-theme-transition` attribute on `<html>`, so other view transitions on the site are untouched.
- With `prefers-reduced-motion: reduce`, or in browsers without View Transitions, the theme switches instantly.

Disclaimer, I used [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) — specifically its same-document transitions guide — to make sure the implementation handled the snapshot lifecycle, fallbacks, and reduced motion properly.

The whole animation lives in one place: [`useThemeTransition.ts`](https://github.com/paulmelero/graficos.net/blob/main/app/components/main-presentation/theme-switcher/composables/useThemeTransition.ts). Try the theme switcher in the header to see it in action.

**References**:

- [View Transition API](https://developer.mozilla.org/en-US/docs/Web/API/ViewTransition)
- [Plug-and-play colour mode module for Nuxt](https://color-mode.nuxtjs.org/)
- [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance)
