import { z } from 'astro/zod'

import { ctaSchema, workSlugSchema } from '../common'

const scenePlaneSchema = z.strictObject({
  work: workSlugSchema.meta({ label: 'Lavoro', hint: 'Lo slug del lavoro, come smoothie-communicate' }),
  label: z
    .string()
    .min(1)
    .optional()
    .meta({ label: 'Targhetta', hint: 'Sopra la schermata, come «Smoothie Communicate · cinque siti»' }),
})

export function heroSectionSchema() {
  return z.strictObject({
    section: z.literal('hero'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    subtitle: z.string().optional().meta({ label: 'Sottotitolo', widget: 'textarea' }),
    buttons: z.array(ctaSchema).max(2).default([]).meta({ label: 'Pulsanti' }),
    scene: z.array(scenePlaneSchema).length(3).meta({
      label: 'I lavori sospesi',
      hint: 'Tre: il primo davanti con la schermata, il secondo dietro in alto, il terzo a destra',
    }),
  })
}

export type HeroSection = z.infer<ReturnType<typeof heroSectionSchema>>
