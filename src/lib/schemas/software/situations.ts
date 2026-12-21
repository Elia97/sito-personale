import { z } from 'astro/zod'

import { ctaSchema, workSlugSchema } from '../common'

const situationSchema = z.strictObject({
  title: z.string().min(1).meta({ label: 'Situazione' }),
  text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
  work: workSlugSchema.optional().meta({
    label: 'Lavoro che le risponde',
    hint: 'Lo slug di uno dei lavori della sezione «I lavori»; senza, la riga invita a scrivere',
  }),
})

export function situationsSectionSchema() {
  return z.strictObject({
    section: z.literal('situations'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    hint: z.string().min(1).meta({ label: 'Invito a scegliere' }),
    items: z.array(situationSchema).min(2).max(4).meta({ label: 'Le situazioni' }),
    empty: z
      .strictObject({
        text: z.string().min(1).meta({ label: 'Testo' }),
        link: ctaSchema.meta({ label: 'Collegamento' }),
      })
      .meta({ label: 'Riga per una situazione senza lavoro' }),
  })
}
