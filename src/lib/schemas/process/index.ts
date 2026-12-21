import { z } from 'astro/zod'

import { contactSectionSchema } from '../agencies/contact'
import { agenciesHeroSectionSchema } from '../agencies/hero'
import { stepsSectionSchema } from '../homepage/steps'
import { livePanelSectionSchema } from './live-panel'

// INJECTION POINT per `pnpm gen:section` (ts-morph): il generatore verifica questa funzione
// e la sua chiamata a z.discriminatedUnion.
export function processCollectionSchema() {
  return z.discriminatedUnion('section', [
    agenciesHeroSectionSchema(),
    stepsSectionSchema(),
    livePanelSectionSchema(),
    contactSectionSchema(),
  ])
}
