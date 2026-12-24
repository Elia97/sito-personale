import { z } from 'astro/zod'

import { ctaSchema } from '../common'

export const LAYERS_TITLE_MAX = 60
export const LAYERS_TEXT_MAX = 180

const choice = z.string().min(1).meta({ label: 'Bottone', hint: 'Come «Con Astro»' })
const text = z.string().min(1).max(LAYERS_TEXT_MAX)
const layerName = z.string().min(1).max(24)

export function layersSectionSchema() {
  return z.strictObject({
    section: z.literal('layers'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z
      .string()
      .min(1)
      .max(LAYERS_TITLE_MAX)
      .meta({ label: 'Titolo', hint: 'Si legge anche sul sito in cima agli strati, e chi visita lo riscrive' }),
    wordpress: z
      .strictObject({
        choice,
        text: text.meta({ label: 'Testo', widget: 'textarea' }),
        layers: z
          .array(layerName.meta({ label: 'Strato' }))
          .min(3)
          .max(6)
          .meta({ label: 'Gli strati sotto il sito', hint: 'Dal più vicino al sito al più lontano' }),
      })
      .meta({ label: 'Con WordPress' }),
    astro: z
      .strictObject({
        choice,
        text: text.meta({ label: 'Testo', widget: 'textarea', hint: 'Chi visita lo riscrive dal pannello di prova' }),
        panel: layerName.meta({ label: 'Lo strato del pannello' }),
        pages: layerName.meta({ label: 'Lo strato delle pagine' }),
      })
      .meta({ label: 'Con Astro' }),
    link: ctaSchema.meta({ label: 'Pulsante' }),
  })
}
