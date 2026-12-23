import { imageSchema } from '@elia97/pannello'
import { z } from 'astro/zod'

import { ctaSchema } from '../common'

export function proofSectionSchema() {
  return z.strictObject({
    section: z.literal('proof'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
    viewLabel: z
      .string()
      .min(1)
      .meta({ label: 'Il bottone che mostra la pagina dal pannello', hint: 'Contorna i testi che si cambiano da qui' }),
    link: ctaSchema.meta({ label: 'Il bottone verso il codice' }),
    image: imageSchema().meta({ label: 'Schermata da desktop' }),
    phoneImage: imageSchema().meta({ label: 'Schermata da telefono' }),
  })
}
