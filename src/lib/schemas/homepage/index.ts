import { z } from 'astro/zod'

import { aboutSectionSchema } from './about'
import { ctaSectionSchema } from './cta'
import { heroSectionSchema } from './hero'
import { layersSectionSchema } from './layers'
import { servicesSectionSchema } from './services'
import { stackSectionSchema } from './stack'
import { stepsSectionSchema } from './steps'
import { worksSectionSchema } from './works'

// INJECTION POINT per `pnpm gen:section` (ts-morph): il generatore verifica questa funzione
// e la sua chiamata a z.discriminatedUnion.
export function homepageCollectionSchema() {
  return z.discriminatedUnion('section', [
    heroSectionSchema(),
    servicesSectionSchema(),
    worksSectionSchema(),
    stepsSectionSchema(),
    ctaSectionSchema(),
    aboutSectionSchema(),
    layersSectionSchema(),
    stackSectionSchema(),
  ])
}
