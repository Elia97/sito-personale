import { z } from 'astro/zod'

import { ctaSchema } from '../common'

export function contactSectionSchema() {
  return z.strictObject({
    section: z.literal('contact'),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
    action: ctaSchema.meta({ label: 'Il pulsante' }),
  })
}
