import { describe, expect, it } from 'vitest'

import { aboutSectionSchema } from '@/lib/schemas/homepage/about'
import { ctaSectionSchema } from '@/lib/schemas/homepage/cta'
import { servicesSectionSchema } from '@/lib/schemas/homepage/services'
import { stepsSectionSchema } from '@/lib/schemas/homepage/steps'
import { worksSectionSchema } from '@/lib/schemas/homepage/works'

const cta = { label: 'Scrivimi', url: '/contatti' }
const service = { kind: 'Software', name: 'PMLI', proof: 'Il caso PMLI', title: 'Gestionali', text: 'Testo' }

const valid = {
  services: {
    section: 'services',
    title: 'Tre tipi di lavoro',
    items: [{ ...service, image: { src: '/lavori/pmli.webp', alt: 'La schermata' }, link: cta }, service],
    closing: { text: 'Non trovi il tuo?', button: cta },
  },
  works: { section: 'works', title: 'Per chi ho lavorato', items: [{ work: 'pmli', summary: 'Breve' }] },
  steps: {
    section: 'steps',
    title: 'Prima capisco, poi stimo',
    items: [
      { title: 'Mi scrivi', text: 'Uno' },
      { title: 'Stimo', text: 'Due' },
    ],
  },
  about: { section: 'about', title: 'Elia Zarantonello', body: 'Testo' },
  cta: { section: 'cta', title: 'Hai un lavoro in arrivo?', action: cta },
}

describe('the homepage section schemas', () => {
  it.each([
    ['services', servicesSectionSchema()],
    ['works', worksSectionSchema()],
    ['steps', stepsSectionSchema()],
    ['about', aboutSectionSchema()],
    ['cta', ctaSectionSchema()],
  ] as const)('accept a well-formed %s section and reject an unknown key', (name, schema) => {
    expect(schema.safeParse(valid[name]).success).toBe(true)
    expect(schema.safeParse({ ...valid[name], subtitile: 'typo' }).success).toBe(false)
  })

  it('keep the links to pages that do not exist yet optional', () => {
    expect(servicesSectionSchema().safeParse({ ...valid.services, items: [service] }).success).toBe(true)
  })

  it('accept a service without a proof, when no published work shows it', () => {
    const { proof: _, ...unproven } = service
    expect(servicesSectionSchema().safeParse({ ...valid.services, items: [unproven] }).success).toBe(true)
  })

  it('accept at most three services', () => {
    const items = [service, service, service, service]
    expect(servicesSectionSchema().safeParse({ ...valid.services, items }).success).toBe(false)
  })

  it('want at least two steps, numbered by their order', () => {
    const items = valid.steps.items.slice(0, 1)
    expect(stepsSectionSchema().safeParse({ ...valid.steps, items }).success).toBe(false)
  })

  it('leave the photo of the about section optional, for the placeholder', () => {
    expect(aboutSectionSchema().safeParse(valid.about).success).toBe(true)
  })

  it('label every editable field for the content panel', () => {
    for (const schema of [
      servicesSectionSchema(),
      worksSectionSchema(),
      stepsSectionSchema(),
      aboutSectionSchema(),
      ctaSectionSchema(),
    ]) {
      const unlabelled = Object.entries(schema.shape)
        .filter(([key, field]) => key !== 'section' && !field.meta()?.label)
        .map(([key]) => key)
      expect(unlabelled).toEqual([])
    }
  })
})
