import { z } from 'astro/zod'

import { ctaSchema } from '../common'

const articleSchema = z.strictObject({
  title: z.string().min(1).meta({ label: 'Titolo' }),
  text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
})

export function livePanelSectionSchema() {
  return z.strictObject({
    section: z.literal('livePanel'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
    example: z
      .strictObject({
        eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
        text: z.string().min(1).meta({ label: 'Frase', widget: 'textarea' }),
        action: ctaSchema.meta({ label: 'Il bottone verso il caso' }),
      })
      .meta({ label: 'Il caso' }),
    demo: z
      .strictObject({
        address: z.string().min(1).meta({ label: 'Indirizzo del sito', hint: 'Finto, come il-tuo-sito.it/blog' }),
        date: z.string().min(1).meta({ label: 'Occhiello dell’articolo', hint: 'Come Blog · 19 dicembre' }),
        before: articleSchema.meta({ label: 'L’articolo di prima', hint: 'Quello che l’anteprima mostra all’arrivo' }),
        after: articleSchema.meta({
          label: 'L’articolo nuovo',
          hint: 'Il titolo si scrive da solo nel pannello; il testo è già nel campo',
        }),
      })
      .meta({ label: 'La prova', hint: 'Una prova finta, in pagina: non salva niente' }),
  })
}
