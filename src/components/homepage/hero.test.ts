import { renderToFragment } from '@test/container'
import { describe, expect, it } from 'vitest'

import Hero from './hero.astro'

const props = {
  section: 'hero',
  title: 'Titolo',
  buttons: [],
} as const

describe('hero.astro', () => {
  it('renders the title as the page h1, since the hero owns it', async () => {
    const document = await renderToFragment(Hero, { props })

    expect(document.querySelector('h1')?.textContent?.trim()).toBe('Titolo')
  })

  it.each([
    ['eyebrow', 'Novità'],
    ['subtitle', 'Sottotitolo'],
    ['availability', 'Disponibile per nuovi lavori'],
  ])('renders the optional %s when the content provides it', async (field, value) => {
    const document = await renderToFragment(Hero, { props: { ...props, [field]: value } })

    expect(document.body.textContent).toContain(value)
  })

  it('styles only the first cta as the primary action, both magnetic', async () => {
    const buttons = [
      { label: 'Scrivimi', url: '/contatti' },
      { label: 'Guarda i lavori', url: '/lavori' },
    ]

    const document = await renderToFragment(Hero, { props: { ...props, buttons } })

    const [primary, secondary] = [...document.querySelectorAll('a')]
    expect(primary?.getAttribute('href')).toBe('/contatti')
    expect(primary?.getAttribute('class')).not.toBe(secondary?.getAttribute('class'))
    expect(document.querySelectorAll('a[data-magnetic] [data-magnetic-label]')).toHaveLength(2)
  })
})

describe('the scene of the hero', () => {
  it('stays out of the accessibility tree, since the text says it all', async () => {
    const document = await renderToFragment(Hero, { props })

    const canvas = document.querySelector('[data-hero] [data-hero-thread]')
    expect(canvas?.closest('[aria-hidden="true"]')).not.toBeNull()
    expect(document.querySelector('.hero-light')?.getAttribute('aria-hidden')).toBe('true')
  })
})
