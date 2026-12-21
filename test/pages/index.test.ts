import { renderToFragment } from '@test/container'
import { SECOND_LOCALE_DESCRIPTION, twoLocaleManifest } from '@test/helpers/second-locale'
import { SCENE_WORKS } from '@test/helpers/works'
import { describe, expect, it, vi } from 'vitest'

import Homepage from '@/pages/index.astro'

vi.mock('astro:config/client', () => import('@test/helpers/second-locale').then((m) => m.twoLocaleConfig))
vi.mock('@/i18n/ui', async (importOriginal) => {
  const { withSecondLocaleDictionary } = await import('@test/helpers/second-locale')
  return withSecondLocaleDictionary(await importOriginal())
})
vi.mock('@/lib/works', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/works')>()),
  getWorks: async () => SCENE_WORKS,
}))
vi.mock('@/lib/homepage', () => {
  const cta = { label: 'Write', url: '/contatti' }
  return {
    getHomepageSections: async () => ({
      hero: {
        title: 'Title',
        buttons: [],
        scene: [{ work: 'smoothie-communicate' }, { work: 'pmli' }, { work: 'buondy' }],
      },
      services: {
        title: 'Services',
        items: [{ kind: 'Software', name: 'PMLI', proof: 'Proof', title: 'Software', text: 'Text' }],
        closing: { text: 'Closing', button: cta },
      },
      works: { title: 'Works', items: [{ work: 'pmli' }] },
      steps: {
        title: 'Steps',
        items: [
          { title: 'One', text: 'One' },
          { title: 'Two', text: 'Two' },
        ],
      },
      about: { title: 'About', body: 'Body' },
      cta: { title: 'Cta', action: cta },
    }),
  }
})

describe('la homepage in una seconda lingua', () => {
  it('porta la descrizione del sito nella sua lingua, nella meta description e nel footer', async () => {
    const request = new Request('https://example.com/en')
    const document = await renderToFragment(Homepage, { request }, twoLocaleManifest)

    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(SECOND_LOCALE_DESCRIPTION)
    expect(document.querySelector('footer')?.textContent).toContain(SECOND_LOCALE_DESCRIPTION)
  })
})
