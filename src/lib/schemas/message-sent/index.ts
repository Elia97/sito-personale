import { z } from 'astro/zod'

import { agenciesHeroSectionSchema } from '../agencies/hero'
import { stepsSectionSchema } from '../homepage/steps'

// INJECTION POINT per `pnpm gen:section` (ts-morph): il generatore verifica questa funzione
// e la sua chiamata a z.discriminatedUnion.
export function messageSentCollectionSchema() {
  return z.discriminatedUnion('section', [agenciesHeroSectionSchema(), stepsSectionSchema()])
}
