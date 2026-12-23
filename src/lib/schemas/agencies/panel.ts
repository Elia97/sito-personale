import { imageSchema } from '@elia97/pannello'
import { z } from 'astro/zod'

import { ctaSchema } from '../common'

export function panelSectionSchema() {
  return z.strictObject({
    section: z.literal('panel'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
    link: ctaSchema.meta({ label: 'Il bottone' }),
    image: imageSchema().meta({ label: 'Schermata da desktop' }),
    phoneImage: imageSchema().meta({ label: 'Schermata da telefono' }),
  })
}
