import { globSync, readFileSync } from 'node:fs'
import { Window } from 'happy-dom'
import { describe, expect, it } from 'vitest'

import { stylesheet, utility } from '../../test/helpers/css-tokens.ts'

const HEADERS = ['agencies/hero.astro', 'homepage/hero.astro', 'works/case-header.astro']
const SECTION_TAG = /<section\b[^>]*>/g
const OWN_SPACE = /(?:^|[\s"])(?:\w+:)?(?:py-[\d[(]|pb-(?:\d|\[\d))/

const withOwnSpace = globSync('src/{components,pages}/**/*.astro')
  .filter((file) => !HEADERS.some((header) => file.endsWith(header)))
  .flatMap((file) =>
    (readFileSync(file, 'utf8').match(SECTION_TAG) ?? [])
      .filter((tag) => OWN_SPACE.test(tag))
      .map((tag) => `${file}: ${tag}`),
  )

const JOINED_RULE = /([^{}]+)\{\s*--section-top: calc\(var\(--section-gap\) - var\(--section-space\)\);/

const joinedSelector = (JOINED_RULE.exec(stylesheet('globals.css'))?.[1] ?? '').replace(/\/\*[\s\S]*?\*\//g, '').trim()

function joined(html: string): string[] {
  const { document } = new Window()
  document.body.innerHTML = `<main>${html}</main>`
  return [...document.querySelectorAll(joinedSelector)].map(({ id }) => id)
}

describe('la distanza fra le sezioni', () => {
  it.each([
    ['--section-space', '4.5rem', '7.5rem'],
    ['--section-gap', '6rem', '10rem'],
  ])('%s vale %s, e %s da md', (token, phone, desktop) => {
    const css = stylesheet('tokens.css')
    expect(css.match(new RegExp(`${token}: .*;`, 'g'))).toEqual([`${token}: ${phone};`, `${token}: ${desktop};`])
    expect(css).toMatch(new RegExp(`@variant md \\{[^}]*${token}: ${desktop};`))
  })

  it('sopra prende la misura della sezione vicina, sotto quella comune', () => {
    expect(utility('section-space')).toContain('padding-top: var(--section-top, var(--section-space));')
    expect(utility('section-space')).toContain('padding-bottom: var(--section-space);')
  })

  it('le sezioni la prendono dalla utility, tranne la testata dei lavori', () => {
    expect(withOwnSpace).toEqual([expect.stringMatching(/^src\/pages\/lavori\/index\.astro: .*pt-6 pb-14/)])
  })

  it('si accorcia fra due sezioni con lo stesso sfondo, chiare o scure', () => {
    expect(
      joined(`
        <section id="hero"></section>
        <section id="light"></section>
        <section id="light-after-light"></section>
        <section id="dark" class="dark"></section>
        <section id="dark-after-dark" class="dark"></section>
        <section id="light-after-dark"></section>
      `),
    ).toEqual(['light-after-light', 'dark-after-dark'])
  })

  it('si accorcia anche con lo script di un componente in mezzo', () => {
    expect(
      joined(`
        <section id="hero"></section><script></script>
        <section id="light"></section><script></script>
        <section id="light-after-light"></section><script></script>
        <section id="dark" class="dark"></section>
      `),
    ).toEqual(['light-after-light'])
  })
})
