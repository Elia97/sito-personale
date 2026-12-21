import { z } from 'astro/zod'

const featureSchema = z.strictObject({
  title: z.string().min(1).meta({ label: 'Titolo' }),
  text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
})

export function featuresSectionSchema() {
  return z.strictObject({
    section: z.literal('features'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    items: z.array(featureSchema).min(2).max(4).meta({ label: 'Le voci' }),
  })
}
