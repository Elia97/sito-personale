import { z } from 'astro/zod'

import { workSlugSchema } from '../common'

export function caseStudySectionSchema() {
  return z.strictObject({
    section: z.literal('caseStudy'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    work: workSlugSchema.meta({ label: 'Lavoro', hint: 'Lo slug del lavoro, come smoothie-communicate' }),
    summary: z.string().min(1).optional().meta({
      label: 'Frase',
      widget: 'textarea',
      hint: 'Senza, resta la frase della lista dei lavori',
    }),
    linkLabel: z.string().min(1).meta({ label: 'Il bottone verso il caso' }),
  })
}
