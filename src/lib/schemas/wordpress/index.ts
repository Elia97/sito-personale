import { z } from 'astro/zod'

import { contactSectionSchema } from '../agencies/contact'
import { agenciesHeroSectionSchema } from '../agencies/hero'
import { stepsSectionSchema } from '../homepage/steps'
import { changesSectionSchema } from './changes'
import { limitsSectionSchema } from './limits'
import { proofSectionSchema } from './proof'

// INJECTION POINT per `pnpm gen:section` (ts-morph): il generatore verifica questa funzione
// e la sua chiamata a z.discriminatedUnion.
export function wordpressCollectionSchema() {
  return z.discriminatedUnion('section', [
    agenciesHeroSectionSchema(),
    changesSectionSchema(),
    limitsSectionSchema(),
    stepsSectionSchema(),
    proofSectionSchema(),
    contactSectionSchema(),
  ])
}
