import { describe, expect, it } from 'vitest'

import { companiesCollectionSchema } from '@/lib/schemas/companies'
import { guaranteesSectionSchema } from '@/lib/schemas/companies/guarantees'
import { pricingSectionSchema } from '@/lib/schemas/companies/pricing'
import { problemsSectionSchema } from '@/lib/schemas/companies/problems'

const problem = {
  phrase: 'Vendiamo per telefono e per email.',
  drawing: 'negozio',
  title: 'Un ecommerce',
  text: 'Chi compra ordina a qualunque ora.',
  linkLabel: 'Leggi il caso',
}
const item = { title: 'Parli sempre con me', text: 'Dal primo messaggio alla messa online.' }

const valid = {
  problems: {
    section: 'problems',
    title: 'Quale di queste frasi potrebbe essere la tua?',
    hint: 'Scegline una',
    back: 'Le altre frasi',
    items: [
      { ...problem, work: 'smoothie-communicate' },
      { ...problem, drawing: 'domanda', url: '/contatti' },
    ],
  },
  guarantees: { section: 'guarantees', title: 'Lavori con una persona sola', items: [item, item] },
  pricing: {
    section: 'pricing',
    title: 'Lo sai prima di decidere',
    items: [item, item],
    action: { label: 'Come lavoro', url: '/come-lavoro' },
  },
}

const acceptsProblem = (candidate: object): boolean =>
  problemsSectionSchema().safeParse({ ...valid.problems, items: [valid.problems.items[0], candidate] }).success

describe('the companies section schemas', () => {
  it.each([
    ['problems', problemsSectionSchema()],
    ['guarantees', guaranteesSectionSchema()],
    ['pricing', pricingSectionSchema()],
  ] as const)('accept a well-formed %s section and reject an unknown key', (name, schema) => {
    expect(schema.safeParse(valid[name]).success).toBe(true)
    expect(schema.safeParse({ ...valid[name], subtitile: 'typo' }).success).toBe(false)
  })

  it('want a problem to lead either to a work or to a link', () => {
    expect(acceptsProblem({ ...problem, work: 'pmli' })).toBe(true)
    expect(acceptsProblem({ ...problem, url: '/contatti' })).toBe(true)
    expect(acceptsProblem(problem)).toBe(false)
    expect(acceptsProblem({ ...problem, work: 'pmli', url: '/contatti' })).toBe(false)
  })

  it('reject a work that does not exist, an unsafe link and an unknown drawing', () => {
    expect(acceptsProblem({ ...problem, work: 'smoothie' })).toBe(false)
    expect(acceptsProblem({ ...problem, url: 'javascript:alert(1)' })).toBe(false)
    expect(acceptsProblem({ ...problem, url: '/contatti', drawing: 'mucchio' })).toBe(false)
  })

  it('route each file of the page to its section by the section key', () => {
    expect(companiesCollectionSchema().safeParse(valid.pricing).success).toBe(true)
    expect(companiesCollectionSchema().safeParse({ ...valid.pricing, section: 'terms' }).success).toBe(false)
  })
})
