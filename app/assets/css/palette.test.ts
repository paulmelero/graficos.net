import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

type Oklab = [number, number, number]

const require = createRequire(import.meta.url)
const mainCss = readFileSync(fileURLToPath(new URL('./main.css', import.meta.url)), 'utf8')
const css = readFileSync(require.resolve('@graficos/g-theme/tokens.css'), 'utf8')
const tokens = Object.fromEntries(
  [...css.matchAll(/--g-color-([a-z-]+):\s*oklab\(([^)]+)\)/g)].map(([, name, value]) => [
    name,
    value.split(/\s+/).map(Number) as Oklab,
  ])
) as Record<string, Oklab>

const oklabToLinearRgb = ([L, a, b]: Oklab) => {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ] as const
}

const toSrgb = (color: Oklab) =>
  oklabToLinearRgb(color).map((c) => {
    const v = Math.min(1, Math.max(0, c))
    return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)
  })

const luminanceFromSrgb = ([r, g, b]: number[]) => {
  const linear = (c: number) => {
    const v = c / 255
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * linear(r!) + 0.7152 * linear(g!) + 0.0722 * linear(b!)
}

const contrast = (fg: Oklab, bg: Oklab) => {
  const [hi, lo] = [luminanceFromSrgb(toSrgb(fg)), luminanceFromSrgb(toSrgb(bg))].sort((a, b) => b - a)
  return (hi! + 0.05) / (lo! + 0.05)
}

const blend = (fg: Oklab, bg: Oklab, alpha: number) =>
  fg.map((_, i) => toSrgb(fg)[i]! * alpha + toSrgb(bg)[i]! * (1 - alpha))

const contrastSrgb = (fg: number[], bg: number[]) => {
  const [hi, lo] = [luminanceFromSrgb(fg), luminanceFromSrgb(bg)].sort((a, b) => b - a)
  return (hi! + 0.05) / (lo! + 0.05)
}

const t = (name: string) => tokens[name]!

describe('palette contrast', () => {
  it('defines the oklab palette variables', () => {
    expect(Object.keys(tokens).sort()).toEqual([
      'blue-graphite',
      'corbeau',
      'dark-ages',
      'lush-aqua',
      'often-orange',
      'perfect-white',
      'white',
    ])
    for (const name of Object.keys(tokens)) {
      expect(mainCss).toContain(`--palette-${name}: var(--g-color-${name});`)
    }
  })

  it.each([
    ['corbeau', 'perfect-white', 7, 'primary text on light surface'],
    ['corbeau', 'white', 7, 'primary text on light cards'],
    ['blue-graphite', 'perfect-white', 7, 'light secondary text and borders'],
    ['blue-graphite', 'white', 7, 'light card text and borders'],
    ['lush-aqua', 'perfect-white', 7, 'light links and headings'],
    ['lush-aqua', 'white', 7, 'light links on cards'],
    ['perfect-white', 'lush-aqua', 7, 'selection text on Lush Aqua'],
    ['perfect-white', 'blue-graphite', 7, 'light header/footer and dark main area text'],
    ['perfect-white', 'corbeau', 7, 'dark header/footer and card text'],
    ['often-orange', 'corbeau', 4.5, 'dark links, hover and accents on cards'],
    ['dark-ages', 'corbeau', 4.5, 'dark card icon accents'],
    ['corbeau', 'often-orange', 4.5, 'orange buttons, chips and badges text'],
  ])('%s on %s reaches %s:1 (%s)', (fg, bg, min, _usage) => {
    expect(contrast(t(fg), t(bg))).toBeGreaterThanOrEqual(min)
  })

  it('keeps Often Orange on Blue Graphite to large text and graphics', () => {
    expect(contrast(t('often-orange'), t('blue-graphite'))).toBeGreaterThanOrEqual(3)
  })

  it('keeps Often Orange on Lush Aqua to large text and graphics', () => {
    expect(contrast(t('often-orange'), t('lush-aqua'))).toBeGreaterThanOrEqual(3)
  })

  it.each([
    ['blue-graphite', 'perfect-white', 0.75, 4.5],
    ['blue-graphite', 'white', 0.75, 4.5],
    ['perfect-white', 'blue-graphite', 0.75, 4.5],
    ['perfect-white', 'blue-graphite', 0.7, 4.5],
  ])('muted %s at %s alpha on %s reaches AA', (fg, bg, alpha, min) => {
    const effective = blend(t(fg), t(bg), alpha)
    expect(contrastSrgb(effective, toSrgb(t(bg)))).toBeGreaterThanOrEqual(min)
  })
})
