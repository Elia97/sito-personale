import { z } from 'astro/zod'

const changeSchema = z.strictObject({
  title: z.string().min(1).meta({ label: 'Titolo' }),
  text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
})

export function changesSectionSchema() {
  return z.strictObject({
    section: z.literal('changes'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    items: z.array(changeSchema).min(2).max(4).meta({ label: 'Che cosa cambia' }),
  })
}
