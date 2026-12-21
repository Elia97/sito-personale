import { describe, expect, it } from 'vitest'

import { agenciesCollectionSchema } from '@/lib/schemas/agencies'
import { caseStudySectionSchema } from '@/lib/schemas/agencies/case-study'
import { contactSectionSchema } from '@/lib/schemas/agencies/contact'
import { agenciesHeroSectionSchema } from '@/lib/schemas/agencies/hero'
import { termsSectionSchema } from '@/lib/schemas/agencies/terms'

const term = { title: 'Il tuo cliente non mi vede', text: 'Parlo con te.' }

const valid = {
  hero: { section: 'hero', title: 'Lavoro per conto della tua agenzia' },
  terms: {
    section: 'terms',
    title: 'Quello che ti garantisco',
    views: {
      legend: 'Guarda il sito di prova',
      client: { label: 'Come lo vede il cliente', shortLabel: 'Il cliente' },
      agency: { label: 'Come lo vedi tu' },
    },
    site: {
      logo: 'Logo',
      menu: ['Chi siamo'],
      mobileMenu: 'Menu',
      title: 'Il sito del tuo cliente',
      labels: ['Codice: nel tuo repository'],
      footer: '© Il tuo cliente',
      credit: 'Nessun credito',
    },
    items: [term],
  },
  caseStudy: { section: 'caseStudy', title: 'Il caso', work: 'smoothie-communicate', linkLabel: 'Leggi il caso' },
  contact: {
    section: 'contact',
    title: 'Hai un cliente che aspetta?',
    text: 'Scrivimi',
    action: { label: 'Scrivimi', url: '/contatti' },
  },
}

describe('the agencies section schemas', () => {
  it.each([
    ['hero', agenciesHeroSectionSchema()],
    ['terms', termsSectionSchema()],
    ['caseStudy', caseStudySectionSchema()],
    ['contact', contactSectionSchema()],
  ] as const)('accept a well-formed %s section and reject an unknown key', (name, schema) => {
    expect(schema.safeParse(valid[name]).success).toBe(true)
    expect(schema.safeParse({ ...valid[name], subtitile: 'typo' }).success).toBe(false)
  })

  it('accept at most four terms', () => {
    const items = [term, term, term, term, term]
    expect(termsSectionSchema().safeParse({ ...valid.terms, items }).success).toBe(false)
  })

  it('reject a work that is not a slug', () => {
    expect(caseStudySectionSchema().safeParse({ ...valid.caseStudy, work: 'Smoothie' }).success).toBe(false)
  })

  it('route each file of the page to its section by the section key', () => {
    expect(agenciesCollectionSchema().safeParse(valid.terms).success).toBe(true)
    expect(agenciesCollectionSchema().safeParse({ ...valid.terms, section: 'about' }).success).toBe(false)
  })
})
