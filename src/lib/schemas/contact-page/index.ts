import { z } from 'astro/zod'

import { agenciesHeroSectionSchema } from '../agencies/hero'
import { emailSectionSchema } from './email'

// INJECTION POINT per `pnpm gen:section` (ts-morph): il generatore verifica questa funzione
// e la sua chiamata a z.discriminatedUnion.
export function contactPageCollectionSchema() {
  return z.discriminatedUnion('section', [agenciesHeroSectionSchema(), emailSectionSchema()])
}
