import { describe, expect, it } from 'vitest'

import { agenciesHeroSectionSchema } from '@/lib/schemas/agencies/hero'
import { softwareCollectionSchema } from '@/lib/schemas/software'
import { featuresSectionSchema } from '@/lib/schemas/software/features'
import { situationsSectionSchema } from '@/lib/schemas/software/situations'
import { worksSectionSchema } from '@/lib/schemas/software/works'

const situations = {
  section: 'situations',
  title: 'Ti riconosci in una di queste?',
  hint: 'Scegline una: sotto si accende il lavoro che le risponde',
  items: [
    { title: 'I fogli Excel non tornano', text: 'Gli stessi dati in più file.' },
    { title: 'Un controllo che si ripete', text: 'Lo stesso giro a mano.', work: 'abc-monitor' },
  ],
  empty: { text: 'Per questa non ho ancora un lavoro da mostrare:', link: { label: 'scrivimi', url: '/contatti' } },
}

const features = {
  section: 'features',
  title: 'Che cosa ti resta',
  items: [
    { title: 'Il software resta tuo', text: 'Il codice e i dati sono tuoi.' },
    { title: 'Una versione sola di ogni dato', text: 'Al posto dei file.' },
  ],
}

const works = { section: 'works', title: 'Software già al lavoro', items: [{ work: 'abc-monitor', summary: 'Breve' }] }

describe('the software section schemas', () => {
  it('accept well-formed works, label them for the content panel and reject an unknown key', () => {
    expect(worksSectionSchema().safeParse(works).success).toBe(true)
    expect(worksSectionSchema().safeParse({ ...works, subtitile: 'typo' }).success).toBe(false)
    const { section: _section, ...editable } = worksSectionSchema().shape
    expect(Object.values(editable).map((field) => field.meta()?.label)).toEqual(['Occhiello', 'Titolo', 'I lavori'])
  })

  it('accept well-formed situations and reject a work that does not exist', () => {
    expect(situationsSectionSchema().safeParse(situations).success).toBe(true)
    const items = [situations.items[0], { ...situations.items[1], work: 'abc-monitors' }]
    expect(situationsSectionSchema().safeParse({ ...situations, items }).success).toBe(false)
  })

  it('reject situations without the line for a situation with no work', () => {
    const { empty: _empty, ...withoutEmpty } = situations
    expect(situationsSectionSchema().safeParse(withoutEmpty).success).toBe(false)
  })

  it('accept two to four features and reject a fifth', () => {
    expect(featuresSectionSchema().safeParse(features).success).toBe(true)
    const items = [...features.items, ...features.items, features.items[0]]
    expect(featuresSectionSchema().safeParse({ ...features, items }).success).toBe(false)
  })

  it('give the shared hero an optional button', () => {
    const hero = { section: 'hero', title: 'Un gestionale fatto per la tua azienda' }
    expect(agenciesHeroSectionSchema().safeParse(hero).success).toBe(true)
    const button = { label: 'Scrivimi del tuo progetto', url: '/contatti' }
    expect(agenciesHeroSectionSchema().safeParse({ ...hero, button }).success).toBe(true)
  })

  it('route each file of the page to its section by the section key', () => {
    expect(softwareCollectionSchema().safeParse(features).success).toBe(true)
    expect(softwareCollectionSchema().safeParse({ ...features, section: 'terms' }).success).toBe(false)
  })
})
