import { globSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { stylesheet } from '../../test/helpers/css-tokens.ts'

const HEADERS = ['agencies/hero.astro', 'homepage/hero.astro', 'works/case-header.astro']
const SECTION_TAG = /<section\b[^>]*>/g
const OWN_SPACE = /(?:^|[\s"])(?:\w+:)?(?:py|pb)-(?:\d|\[\d)/

const withOwnSpace = globSync('src/{components,pages}/**/*.astro')
  .filter((file) => !HEADERS.some((header) => file.endsWith(header)))
  .flatMap((file) =>
    (readFileSync(file, 'utf8').match(SECTION_TAG) ?? [])
      .filter((tag) => OWN_SPACE.test(tag))
      .map((tag) => `${file}: ${tag}`),
  )

describe('la distanza fra le sezioni', () => {
  it('è 72 px, e 120 da md', () => {
    const css = stylesheet('tokens.css')
    expect(css.match(/--section-space: .*;/g)).toEqual(['--section-space: 4.5rem;', '--section-space: 7.5rem;'])
    expect(css).toMatch(/@variant md \{\s*--section-space: 7\.5rem;/)
  })

  it('le sezioni la prendono dal token, tranne la testata dei lavori', () => {
    expect(withOwnSpace).toEqual([expect.stringMatching(/^src\/pages\/lavori\/index\.astro: .*pt-6 pb-14/)])
  })

  it.each(['layers', 'stack', 'limits', 'problems'])('%s.css la prende dal token', (name) => {
    expect(stylesheet(`${name}.css`)).toContain(`.${name} {`)
    expect(stylesheet(`${name}.css`)).toContain('padding-block: var(--section-space);')
  })
})
