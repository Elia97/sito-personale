import { renderToFragment } from '@test/container'
import { SCENE_WORKS } from '@test/helpers/works'
import { describe, expect, it, vi } from 'vitest'

import Hero from './hero.astro'

vi.mock('@/lib/works', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/works')>()),
  getWorks: async () => SCENE_WORKS,
}))

const props = {
  section: 'hero',
  title: 'Titolo',
  buttons: [],
  scene: [{ work: 'smoothie-communicate', label: 'Cinque siti' }, { work: 'pmli' }, { work: 'buondy' }],
} as const

describe('hero.astro', () => {
  it('renders the title as the page h1, since the hero owns it', async () => {
    const document = await renderToFragment(Hero, { props })

    expect(document.querySelector('h1')?.textContent?.trim()).toBe('Titolo')
  })

  it.each([
    ['eyebrow', 'Novità'],
    ['subtitle', 'Sottotitolo'],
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

    expect(document.querySelector('[data-hero-scene]')?.getAttribute('aria-hidden')).toBe('true')
    expect(document.querySelectorAll('.hero-plane')).toHaveLength(3)
  })

  it('shows the screenshot of the front work with its label, decorative', async () => {
    const document = await renderToFragment(Hero, { props })

    const front = document.querySelector('.hero-plane-front')
    expect(front?.querySelector('img')?.getAttribute('alt')).toBe('')
    expect(front?.textContent).toContain('Cinque siti')
  })

  it('shows a placeholder thumbnail for a work without a screenshot', async () => {
    const document = await renderToFragment(Hero, { props })

    expect(document.querySelector('.hero-plane-back img')).toBeNull()
    expect(document.querySelector('.hero-plane-back')?.textContent).toContain('PMLI')
  })
})
