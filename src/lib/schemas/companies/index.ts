import { z } from 'astro/zod'

import { contactSectionSchema } from '../agencies/contact'
import { agenciesHeroSectionSchema } from '../agencies/hero'
import { guaranteesSectionSchema } from './guarantees'
import { pricingSectionSchema } from './pricing'
import { problemsSectionSchema } from './problems'

// INJECTION POINT per `pnpm gen:section` (ts-morph): il generatore verifica questa funzione
// e la sua chiamata a z.discriminatedUnion.
export function companiesCollectionSchema() {
  return z.discriminatedUnion('section', [
    agenciesHeroSectionSchema(),
    problemsSectionSchema(),
    guaranteesSectionSchema(),
    pricingSectionSchema(),
    contactSectionSchema(),
  ])
}
