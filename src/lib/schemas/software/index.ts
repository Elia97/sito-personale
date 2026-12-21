import { z } from 'astro/zod'

import { contactSectionSchema } from '../agencies/contact'
import { agenciesHeroSectionSchema } from '../agencies/hero'
import { stepsSectionSchema } from '../homepage/steps'
import { worksSectionSchema } from '../homepage/works'
import { featuresSectionSchema } from './features'
import { situationsSectionSchema } from './situations'

// INJECTION POINT per `pnpm gen:section` (ts-morph): il generatore verifica questa funzione
// e la sua chiamata a z.discriminatedUnion.
export function softwareCollectionSchema() {
  return z.discriminatedUnion('section', [
    agenciesHeroSectionSchema(),
    situationsSectionSchema(),
    worksSectionSchema(),
    stepsSectionSchema(),
    featuresSectionSchema(),
    contactSectionSchema(),
  ])
}
