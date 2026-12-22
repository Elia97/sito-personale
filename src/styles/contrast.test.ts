import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import {
  controlHoverMix,
  hoverRatio,
  type Oklch,
  primitives,
  ratio,
  role,
  roles,
} from '../../test/helpers/css-tokens.ts'

// Forma eseguibile di docs/guides/ui-components.md § Contrasto.

const palette = primitives()
const light = roles('light.css', palette)
// Il tema scuro ridefinisce solo una parte dell'insieme; il resto eredita da :root.
const dark = { ...light, ...roles('dark.css', palette) }
const themes = [
  ['light', light],
  ['dark', dark],
] as const

// WCAG 1.4.3, testo normale.
const TEXT_PAIRS = [
  ['foreground', 'background'],
  ['foreground', 'card'],
  ['muted-foreground', 'background'],
  ['muted-foreground', 'card'],
  ['popover-foreground', 'popover'],
  ['primary-foreground', 'primary'],
  ['brand-foreground', 'brand'],
  ['secondary-foreground', 'secondary'],
  ['accent-foreground', 'accent'],
  // I due ruoli dello stesso token: l'errore di form è `text-destructive`, il bottone è
  // `bg-destructive` con sopra `--destructive-foreground`.
  ['destructive', 'background'],
  ['destructive', 'card'],
  ['destructive-foreground', 'destructive'],
  ['success', 'background'],
  ['success', 'card'],
  ['warning', 'background'],
  ['warning', 'card'],
  // Il testo delle varianti di stato di alert.astro sta sul loro fondo `muted`.
  ['foreground', 'muted'],
  ['foreground', 'field'],
  // Le due schede del costo di companies/pricing.astro.
  ['primary', 'muted'],
  ['muted-foreground', 'muted'],
] as const

// WCAG 1.4.11, confini di un componente di interfaccia.
const UI_PAIRS = [
  ['input', 'background'],
  // Il form di contatto sta dentro una Card, che è la più stretta delle due.
  ['input', 'card'],
  ['ring', 'background'],
  ['ring', 'card'],
  ['input', 'field'],
  // `brand-display` è solo testo grande, a cui la WCAG 1.4.3 chiede 3:1.
  ['brand-display', 'background'],
  // Bordo e icona delle varianti di stato di alert.astro, sul loro fondo `muted`.
  ['destructive', 'muted'],
  ['success', 'muted'],
  ['warning', 'muted'],
] as const

// Le varianti `inverse` e `glow` di button.astro stanno solo nelle sezioni d'inchiostro, `dark bg-ink`.
const INK_PAIRS = [
  ['ink', 'foreground'],
  ['foreground', 'brand-display'],
] as const

// `bg-hover-*` di globals.css mescola con `--control-hover-mix` il riempimento di `default`, `brand` e
// `destructive` in button.astro, e il bottone sta sul fondo o dentro una Card.
const HOVER_PAIRS = [
  ['primary-foreground', 'primary', 'background'],
  ['primary-foreground', 'primary', 'card'],
  ['brand-foreground', 'brand', 'background'],
  ['brand-foreground', 'brand', 'card'],
  ['destructive-foreground', 'destructive', 'background'],
  ['destructive-foreground', 'destructive', 'card'],
] as const
const hoverMix = controlHoverMix()

const BLACK: Oklch = [0, 0, 0]
const WHITE: Oklch = [1, 0, 0]
const header = readFileSync(new URL('../components/layout/header.astro', import.meta.url), 'utf8')

function headerTransparency(surface: string): number {
  const [, percent] = header.match(new RegExp(`bg-${surface}/(\\d+)`)) ?? []
  if (!percent) throw new Error(`header.astro non ha più un fondo bg-${surface}/<opacità>`)
  return 1 - Number(percent) / 100
}

const HEADER_SURFACES = [
  ['di carta', light, 'background', BLACK],
  ['del tema scuro', dark, 'background', WHITE],
  ["d'inchiostro", dark, 'ink', WHITE],
] as const

describe.each(themes)('%s theme', (_name, tokens) => {
  it.each(TEXT_PAIRS)('%s on %s clears 4.5:1', (fg, bg) => {
    const pair = [tokens[fg], tokens[bg]] as const
    expect(pair[0], `--${fg} is not mapped`).toBeDefined()
    expect(pair[1], `--${bg} is not mapped`).toBeDefined()
    expect(ratio(pair[0] as Oklch, pair[1] as Oklch)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(UI_PAIRS)('%s on %s clears 3:1', (fg, bg) => {
    const pair = [tokens[fg], tokens[bg]] as const
    expect(ratio(pair[0] as Oklch, pair[1] as Oklch)).toBeGreaterThanOrEqual(3)
  })

  it.each(HOVER_PAIRS)("%s su %s all'hover, sopra %s, supera 4,5:1", (fg, fill, surface) => {
    const [text, hover, under] = [tokens[fg], tokens[fill], tokens[surface]] as Oklch[]
    expect(hoverRatio(text as Oklch, hover as Oklch, under as Oklch, hoverMix)).toBeGreaterThanOrEqual(4.5)
  })
})

describe('dark theme, on the ink sections', () => {
  it.each(INK_PAIRS)('%s on %s clears 4.5:1', (fg, bg) => {
    expect(ratio(dark[fg] as Oklch, dark[bg] as Oklch)).toBeGreaterThanOrEqual(4.5)
  })
})

describe.each(HEADER_SURFACES)("l'intestazione %s, sul fondo peggiore", (_name, tokens, surface, page) => {
  it.each(['primary', 'foreground'])('%s supera 4,5:1', (text) => {
    const mix = { color: 'transparent', amount: headerTransparency(surface) } as const
    const file = tokens === light ? 'light.css' : 'dark.css'
    expect(hoverRatio(role(tokens, text, file), role(tokens, surface, file), page, mix)).toBeGreaterThanOrEqual(4.5)
  })
})

const home = readFileSync(new URL('./home.css', import.meta.url), 'utf8')

function glowOf(selector: string): { name: string; transparency: number } {
  const rule = home.slice(home.indexOf(`${selector} {`))
  const [, name, percent] = rule.match(/--glow: color-mix\(in oklab, var\(--([\w-]+)\) (\d+)%, transparent\)/) ?? []
  if (!name || !percent) throw new Error(`home.css non ha più un --glow in ${selector}`)
  return { name, transparency: 1 - Number(percent) / 100 }
}

describe.each([
  ['chiara', light, 'light.css', '.hero'],
  ['scura', dark, 'dark.css', ':where(.dark) .hero'],
] as const)('la testata %s, al centro della luce', (_name, tokens, file, selector) => {
  it.each(['primary', 'foreground', 'muted-foreground'])('%s supera 4,5:1', (text) => {
    const { name, transparency } = glowOf(selector)
    const mix = { color: 'transparent', amount: transparency } as const
    const [ink, paper] = [role(tokens, text, file), role(tokens, 'background', file)]
    expect(hoverRatio(ink, role(palette, name, 'tokens.css'), paper, mix)).toBeGreaterThanOrEqual(4.5)
  })
})

const terms = readFileSync(new URL('./terms.css', import.meta.url), 'utf8')

describe('il titolo dei termini per le agenzie', () => {
  it.each([
    ['front', /\.terms-lit-front \{\s*opacity: calc\(1 - var\(--b\) \* ([\d.]+)\)/, (off: number) => 1 - off],
    ['back', /\.terms-lit-back \{\s*opacity: calc\(([\d.]+) \+/, (off: number) => off],
  ] as const)('%s, spento, supera il 3:1 del testo grande', (_side, rule, opacityOf) => {
    const [, value] = terms.match(rule) ?? []
    if (!value) throw new Error('terms.css non ha più l’opacità di una metà del titolo')
    const mix = { color: 'transparent', amount: 1 - opacityOf(Number(value)) } as const
    const [text, ink] = [role(dark, 'foreground', 'dark.css'), role(dark, 'ink', 'dark.css')]
    expect(hoverRatio(ink, text, ink, mix)).toBeGreaterThanOrEqual(3)
  })
})

const problems = readFileSync(new URL('./problems.css', import.meta.url), 'utf8')

describe('le frasi non scelte della pagina per le aziende', () => {
  it("superano il 4,5:1 sull'inchiostro", () => {
    const [, value] = problems.match(/\[data-has-choice\] & \{\s*opacity: ([\d.]+)/) ?? []
    if (!value) throw new Error('problems.css non ha più l’opacità delle frasi non scelte')
    const mix = { color: 'transparent', amount: 1 - Number(value) } as const
    const [text, ink] = [role(dark, 'foreground', 'dark.css'), role(dark, 'ink', 'dark.css')]
    expect(hoverRatio(ink, text, ink, mix)).toBeGreaterThanOrEqual(4.5)
  })
})
