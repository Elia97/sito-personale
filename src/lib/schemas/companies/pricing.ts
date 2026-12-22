import { z } from 'astro/zod'

import { ctaSchema } from '../common'

const priceSchema = z.strictObject({
  title: z.string().min(1).meta({ label: 'Per che cosa' }),
  text: z.string().min(1).meta({ label: 'Come si arriva alla stima', widget: 'textarea' }),
})

export function pricingSectionSchema() {
  return z.strictObject({
    section: z.literal('pricing'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    items: z.array(priceSchema).length(2).meta({ label: 'Le due schede' }),
    action: ctaSchema.meta({ label: 'Il pulsante' }),
  })
}
