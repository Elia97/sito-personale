import { z } from 'astro/zod'

import { WORK_CATEGORIES } from '../works'

const kindName = z.string().min(1).max(14)

const technologySchema = z.strictObject({
  name: z.string().min(1).max(20).meta({ label: 'Nome' }),
  kinds: z
    .array(z.enum(WORK_CATEGORIES))
    .min(1)
    .meta({ label: 'Si accende con', hint: 'I tipi di lavoro in cui la usi' }),
})

const layerSchema = z.strictObject({
  name: z.string().min(1).max(40).meta({ label: 'Strato', hint: 'Come «Dove gira»' }),
  technologies: z.array(technologySchema).min(1).max(5).meta({ label: 'Le tecnologie' }),
})

export function stackSectionSchema() {
  return z.strictObject({
    section: z.literal('stack'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    kinds: z
      .strictObject({
        siti: kindName.meta({ label: 'Il bottone dei siti' }),
        ecommerce: kindName.meta({ label: 'Il bottone degli ecommerce' }),
        software: kindName.meta({ label: 'Il bottone del software', hint: 'È quello acceso all’arrivo' }),
      })
      .meta({ label: 'I tipi di lavoro' }),
    layers: z.array(layerSchema).min(3).max(6).meta({ label: 'Gli strati', hint: 'Da quello che si vede a dove gira' }),
  })
}
