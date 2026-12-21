import { describe, expect, it } from 'vitest'

import { stylesheet } from '../../test/helpers/css-tokens.ts'

const declared = (css: string, token: string): string => css.match(new RegExp(`--${token}:\\s*([^;]+);`))?.[1] ?? ''

describe("l'alone del fuoco dei campi", () => {
  it.each(['light.css', 'dark.css'])('in %s è il colore di --ring al 18%%', (file) => {
    const theme = stylesheet(file)
    const primitive = declared(theme, 'ring').match(/var\(--([\w-]+)\)/)?.[1] ?? ''
    const ring = declared(stylesheet('tokens.css'), primitive).replace(/\)$/, '')

    expect(ring).toMatch(/^oklch\(/)
    expect(declared(theme, 'field-focus-shadow')).toContain(`${ring} / 0.18)`)
  })
})
