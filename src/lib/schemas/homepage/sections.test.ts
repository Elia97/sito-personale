import { describe, expect, it } from 'vitest'

import { aboutSectionSchema } from '@/lib/schemas/homepage/about'
import { ctaSectionSchema } from '@/lib/schemas/homepage/cta'
import { layersSectionSchema } from '@/lib/schemas/homepage/layers'
import { servicesSectionSchema } from '@/lib/schemas/homepage/services'
import { stackSectionSchema } from '@/lib/schemas/homepage/stack'
import { stepsSectionSchema } from '@/lib/schemas/homepage/steps'

const cta = { label: 'Scrivimi', url: '/contatti' }
const service = { kind: 'Software', name: 'PMLI', proof: 'Il caso PMLI', title: 'Gestionali', text: 'Testo' }

const valid = {
  services: {
    section: 'services',
    title: 'Tre tipi di lavoro',
    items: [{ ...service, image: { src: '/lavori/pmli.webp', alt: 'La schermata' }, link: cta }, service],
    closing: { text: 'Non trovi il tuo?', button: cta },
  },
  layers: {
    section: 'layers',
    title: 'Lascia WordPress, non l’autonomia.',
    wordpress: { choice: 'Con WordPress', text: 'Testo', layers: ['Tema', 'Plugin', 'Database'] },
    astro: { choice: 'Con Astro', text: 'Testo', panel: 'Il pannello', pages: 'Le pagine' },
    link: cta,
  },
  stack: {
    section: 'stack',
    title: 'Dall’interfaccia al database',
    kinds: { siti: 'Siti', ecommerce: 'Ecommerce', software: 'Software' },
    layers: Array(3).fill({ name: 'I dati', technologies: [{ name: 'PostgreSQL', kinds: ['ecommerce', 'software'] }] }),
  },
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
    ['layers', layersSectionSchema()],
    ['stack', stackSectionSchema()],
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

  it('accept a service that names the sites of a work, and reject a work that does not exist', () => {
    const naming = (work: string) => ({ ...valid.services, items: [{ ...service, work }] })
    expect(servicesSectionSchema().safeParse(naming('smoothie-communicate')).success).toBe(true)
    expect(servicesSectionSchema().safeParse(naming('smoothie')).success).toBe(false)
  })

  it('accept at most three services', () => {
    const items = [service, service, service, service]
    expect(servicesSectionSchema().safeParse({ ...valid.services, items }).success).toBe(false)
  })

  it('want at least two steps, numbered by their order', () => {
    const items = valid.steps.items.slice(0, 1)
    expect(stepsSectionSchema().safeParse({ ...valid.steps, items }).success).toBe(false)
  })

  it('leave the photo of the about section optional, since it stands on its text alone', () => {
    expect(aboutSectionSchema().safeParse(valid.about).success).toBe(true)
  })

  it('label every editable field for the content panel', () => {
    for (const schema of [
      servicesSectionSchema(),
      layersSectionSchema(),
      stackSectionSchema(),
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

describe('the layers under the site', () => {
  it('keep the pile of WordPress between three and six layers, the poses the sheet has', () => {
    const { wordpress } = valid.layers
    const pileOf = (count: number) => ({
      ...valid.layers,
      wordpress: { ...wordpress, layers: Array(count).fill('Plugin') },
    })
    expect(layersSectionSchema().safeParse(pileOf(6)).success).toBe(true)
    expect(layersSectionSchema().safeParse(pileOf(7)).success).toBe(false)
    expect(layersSectionSchema().safeParse(pileOf(2)).success).toBe(false)
  })
})

describe('the stack', () => {
  it('reject a technology that no kind of work lights, or that names an unknown one', () => {
    const litBy = (kinds: string[]) => ({
      ...valid.stack,
      layers: Array(3).fill({ name: 'I dati', technologies: [{ name: 'PostgreSQL', kinds }] }),
    })
    expect(stackSectionSchema().safeParse(litBy(['siti'])).success).toBe(true)
    expect(stackSectionSchema().safeParse(litBy([])).success).toBe(false)
    expect(stackSectionSchema().safeParse(litBy(['app'])).success).toBe(false)
  })
})
