import { renderToFragment } from '@test/container'
import { describe, expect, it } from 'vitest'

import About from './about.astro'

const props = { section: 'about', title: 'Titolo', body: 'Testo' } as const

describe('about.astro', () => {
  it('holds the text alone without a photo, with no empty frame beside it', async () => {
    const document = await renderToFragment(About, { props })

    const container = document.querySelector('section > div')
    expect(container?.children).toHaveLength(1)
    expect(container?.querySelector('h2')?.textContent?.trim()).toBe('Titolo')
    expect(container?.textContent).toContain('Testo')
  })

  it('puts the photo beside the text when the content provides it', async () => {
    const image = { src: 'https://res.cloudinary.com/demo/image/upload/elia.jpg', alt: 'Elia Zarantonello' }

    const document = await renderToFragment(About, { props: { ...props, image } })

    expect(document.querySelector('section > div')?.children).toHaveLength(2)
    expect(document.querySelector('img')?.getAttribute('alt')).toBe('Elia Zarantonello')
  })
})
