import { z } from 'astro/zod'

const guaranteeSchema = z.strictObject({
  title: z.string().min(1).meta({ label: 'Titolo' }),
  text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
})

export function guaranteesSectionSchema() {
  return z.strictObject({
    section: z.literal('guarantees'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    items: z.array(guaranteeSchema).min(2).max(4).meta({ label: 'Le garanzie' }),
  })
}
