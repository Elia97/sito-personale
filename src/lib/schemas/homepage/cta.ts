import { z } from 'astro/zod'

import { ctaSchema } from '../common'

export function ctaSectionSchema() {
  return z.strictObject({
    section: z.literal('cta'),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    subtitle: z.string().optional().meta({ label: 'Sottotitolo', widget: 'textarea' }),
    action: ctaSchema.meta({ label: 'Il bottone rotondo' }),
    secondaryAction: ctaSchema.optional().meta({ label: 'Il secondo pulsante' }),
  })
}
