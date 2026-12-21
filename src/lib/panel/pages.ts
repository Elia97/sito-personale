import { definePanelPages } from '@elia97/pannello'

import { aboutSectionSchema } from '@/lib/schemas/homepage/about'
import { ctaSectionSchema } from '@/lib/schemas/homepage/cta'
import { heroSectionSchema } from '@/lib/schemas/homepage/hero'
import { servicesSectionSchema } from '@/lib/schemas/homepage/services'
import { stepsSectionSchema } from '@/lib/schemas/homepage/steps'
import { worksSectionSchema } from '@/lib/schemas/homepage/works'

export const pages = definePanelPages({
  homepage: {
    title: 'Homepage',
    sections: {
      hero: { title: 'Testata', file: 'src/content/homepage/hero.yml', schema: heroSectionSchema() },
      services: {
        title: 'Che cosa faccio',
        file: 'src/content/homepage/services.yml',
        schema: servicesSectionSchema(),
      },
      works: { title: 'Lavori', file: 'src/content/homepage/works.yml', schema: worksSectionSchema() },
      steps: { title: 'Come lavoro', file: 'src/content/homepage/steps.yml', schema: stepsSectionSchema() },
      about: { title: 'Chi sono', file: 'src/content/homepage/about.yml', schema: aboutSectionSchema() },
      cta: { title: 'Banner finale', file: 'src/content/homepage/cta.yml', schema: ctaSectionSchema() },
    },
  },
})
