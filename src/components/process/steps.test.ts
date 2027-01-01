import { renderToFragment } from '@test/container'
import { describe, expect, it } from 'vitest'

import Steps from './steps.astro'

const steps = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ title: `Passo ${String(index + 1)}`, text: 'Testo' }))

describe('process/steps.astro', () => {
  it.each([3, 5])('tells the stylesheet there are %i steps', async (count) => {
    const document = await renderToFragment(Steps, {
      props: { section: 'steps', title: 'I passi', items: steps(count) },
    })

    expect(document.querySelector('[data-steps-track]')?.getAttribute('style')).toBe(`--steps-count: ${String(count)}`)
  })
})
