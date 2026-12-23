import { describe, expect, it } from 'vitest'

import { wordpressCollectionSchema } from '@/lib/schemas/wordpress'
import { changesSectionSchema } from '@/lib/schemas/wordpress/changes'
import { limitsSectionSchema } from '@/lib/schemas/wordpress/limits'
import { proofSectionSchema } from '@/lib/schemas/wordpress/proof'

const change = { title: 'Entri con un link', text: 'Ti arriva via email.' }
const request = { request: 'Aggiungere un plugin', who: 'io', answer: 'Non si installano plugin.' }

const valid = {
  changes: { section: 'changes', title: 'Devi solo scrivere', items: [change, change] },
  limits: {
    section: 'limits',
    title: 'I contenuti li cambi tu',
    hint: 'A chi tocca?',
    sides: { tu: { word: 'tu', label: 'Dal pannello' }, io: { word: 'io', label: 'Con il codice' } },
    items: [request, { ...request, who: 'tu' }],
  },
  proof: {
    section: 'proof',
    title: 'Il sito si aggiorna così',
    text: 'Il codice è pubblico.',
    viewLabel: 'Guarda questa pagina dal pannello',
    link: { label: 'Guarda il codice', url: 'https://github.com/Elia97/pannello' },
    image: { src: '/da-wordpress-ad-astro/desktop.webp', alt: 'Il pannello' },
    phoneImage: { src: '/da-wordpress-ad-astro/phone.webp', alt: 'Il pannello, da telefono' },
  },
}

describe('the section schemas of the WordPress page', () => {
  it.each([
    ['changes', changesSectionSchema()],
    ['limits', limitsSectionSchema()],
    ['proof', proofSectionSchema()],
  ] as const)('accept a well-formed %s section and reject an unknown key', (name, schema) => {
    expect(schema.safeParse(valid[name]).success).toBe(true)
    expect(schema.safeParse({ ...valid[name], subtitile: 'typo' }).success).toBe(false)
  })

  it('want every request to belong to one of the two sides', () => {
    const items = [request, { ...request, who: 'noi' }]
    expect(limitsSectionSchema().safeParse({ ...valid.limits, items }).success).toBe(false)
  })

  it('route each file of the page to its section by the section key', () => {
    expect(wordpressCollectionSchema().safeParse(valid.limits).success).toBe(true)
    expect(wordpressCollectionSchema().safeParse({ ...valid.limits, section: 'terms' }).success).toBe(false)
  })
})
