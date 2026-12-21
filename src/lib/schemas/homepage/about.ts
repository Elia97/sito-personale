import { imageSchema } from '@elia97/pannello'
import { z } from 'astro/zod'

export function aboutSectionSchema() {
  return z.strictObject({
    section: z.literal('about'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    body: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
    image: imageSchema().optional().meta({
      label: 'Foto',
      hint: 'Mezzo busto, 4:5; senza, al suo posto resta il riquadro vuoto',
    }),
  })
}
