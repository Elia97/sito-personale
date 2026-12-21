import { z } from 'astro/zod'

import { stepsSectionSchema } from '../homepage/steps'
import { caseStudySectionSchema } from './case-study'
import { contactSectionSchema } from './contact'
import { agenciesHeroSectionSchema } from './hero'
import { panelSectionSchema } from './panel'
import { termsSectionSchema } from './terms'

// INJECTION POINT per `pnpm gen:section` (ts-morph): il generatore verifica questa funzione
// e la sua chiamata a z.discriminatedUnion.
export function agenciesCollectionSchema() {
  return z.discriminatedUnion('section', [
    agenciesHeroSectionSchema(),
    termsSectionSchema(),
    stepsSectionSchema(),
    panelSectionSchema(),
    caseStudySectionSchema(),
    contactSectionSchema(),
  ])
}
