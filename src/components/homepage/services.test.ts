import { renderToFragment } from '@test/container'
import { fakeWork } from '@test/helpers/works'
import { describe, expect, it, vi } from 'vitest'

import type { Work } from '@/lib/works'

import Services from './services.astro'

vi.mock('@/lib/works', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/works')>()),
  getWorks: async () => [
    fakeWork('smoothie-communicate', {
      sites: { title: 'I siti', items: [{ name: 'ATC' }, { name: 'Red Solutions' }] } as Work['data']['sites'],
    }),
    fakeWork('abc-monitor'),
  ],
}))

const service = { kind: 'Siti', name: 'Nome', title: 'Titolo', text: 'Testo' }
const closing = { text: 'Non trovi il tuo?', button: { label: 'Scrivimi', url: '/contatti' } }

async function render(items: object[], link?: object) {
  const props = { section: 'services', title: 'Titolo', items, closing: { ...closing, ...(link && { link }) } }
  return renderToFragment(Services, { props })
}

describe('services.astro', () => {
  it('names the sites of the work a service points to, and leaves the other cards without the line', async () => {
    const document = await render([
      { ...service, work: 'smoothie-communicate' },
      { ...service, work: 'abc-monitor' },
      service,
    ])
    const lines = [...document.querySelectorAll('li')].map((card) =>
      card.querySelector('[data-service-sites]')?.textContent?.trim(),
    )

    expect(lines).toEqual(['ATC · Red\u00a0Solutions', undefined, undefined])
  })

  it('puts the link beside the closing button only when the content has it', async () => {
    const closingLinks = async (link?: object) =>
      [...(await render([service], link)).querySelectorAll('a')].map((anchor) => anchor.textContent?.trim())

    expect(await closingLinks()).toEqual(['Scrivimi'])
    expect(await closingLinks({ label: 'Tutti i lavori', url: '/lavori' })).toEqual(['Scrivimi', 'Tutti i lavori'])
  })
})
