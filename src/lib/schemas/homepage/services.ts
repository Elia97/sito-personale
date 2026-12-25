import { imageSchema } from '@elia97/pannello'
import { z } from 'astro/zod'

import { ctaSchema, workSlugSchema } from '../common'

const serviceSchema = z.strictObject({
  image: imageSchema().optional().meta({
    label: 'Schermata',
    hint: "Senza, al suo posto c'è la miniatura con il tipo e il nome qui sotto",
  }),
  kind: z.string().min(1).meta({ label: 'Tipo nella miniatura', hint: 'Come «Ecommerce» o «Software»' }),
  name: z
    .string()
    .min(1)
    .meta({ label: 'Nome nella miniatura', hint: 'Il lavoro che fa da prova, o «Il tuo negozio» quando non c’è' }),
  proof: z
    .string()
    .min(1)
    .optional()
    .meta({ label: 'La prova', hint: 'Come «Il caso ABC Monitor»; senza, la riga non si vede' }),
  title: z.string().min(1).meta({ label: 'Titolo' }),
  text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
  work: workSlugSchema.optional().meta({
    label: 'Il caso con i siti',
    hint: 'I nomi dei siti di quel caso si leggono sotto il testo; senza, la riga non si vede',
  }),
  link: ctaSchema.optional().meta({ label: 'Collegamento', hint: 'Al caso o alla pagina del servizio' }),
})

export function servicesSectionSchema() {
  return z.strictObject({
    section: z.literal('services'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    items: z.array(serviceSchema).min(1).max(3).meta({ label: 'I servizi' }),
    closing: z
      .strictObject({
        text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
        button: ctaSchema.meta({ label: 'Pulsante' }),
        link: ctaSchema.optional().meta({ label: 'Collegamento accanto al pulsante' }),
      })
      .meta({ label: 'La riga in fondo' }),
  })
}
