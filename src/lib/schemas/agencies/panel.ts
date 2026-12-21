import { z } from 'astro/zod'

import { workSlugSchema } from '../common'

export function panelSectionSchema() {
  return z.strictObject({
    section: z.literal('panel'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
    work: workSlugSchema.meta({ label: 'Lavoro', hint: 'Da qui arrivano le schermate e il collegamento' }),
    linkLabel: z.string().min(1).meta({ label: 'Il bottone verso il caso' }),
  })
}
