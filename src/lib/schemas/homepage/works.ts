import { z } from 'astro/zod'

import { ctaSchema, workSlugSchema } from '../common'

const featuredWorkSchema = z.strictObject({
  work: workSlugSchema.meta({ label: 'Lavoro', hint: 'Lo slug del lavoro, come pmli' }),
  summary: z.string().min(1).optional().meta({
    label: 'Frase',
    widget: 'textarea',
    hint: 'Senza, resta la frase della lista dei lavori',
  }),
})

export function worksSectionSchema() {
  return z.strictObject({
    section: z.literal('works'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    link: ctaSchema.optional().meta({ label: 'Collegamento a tutti i lavori' }),
    items: z
      .array(featuredWorkSchema)
      .min(1)
      .meta({ label: 'I lavori', hint: "In ordine; il primo è aperto all'arrivo" }),
  })
}
