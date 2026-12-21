import { z } from 'astro/zod'

import { ctaSchema } from '../common'

const stepSchema = z.strictObject({
  title: z.string().min(1).meta({ label: 'Titolo' }),
  text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
})

export function stepsSectionSchema() {
  return z.strictObject({
    section: z.literal('steps'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    items: z.array(stepSchema).min(2).max(5).meta({ label: 'I passi', hint: 'Numerati nell’ordine' }),
    button: ctaSchema.optional().meta({ label: 'Pulsante' }),
  })
}
