import { z } from 'astro/zod'

import { ctaSchema, workSlugSchema } from '../common'

export const PROBLEM_DRAWINGS = ['sito', 'negozio', 'gestionale', 'domanda'] as const
export type ProblemDrawing = (typeof PROBLEM_DRAWINGS)[number]

const problemSchema = z
  .strictObject({
    phrase: z.string().min(1).meta({ label: 'La frase dell’azienda', widget: 'textarea', hint: 'Senza virgolette' }),
    drawing: z.enum(PROBLEM_DRAWINGS).meta({ label: 'Il disegno dei pezzi' }),
    title: z.string().min(1).meta({ label: 'Che cosa le serve' }),
    text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
    proof: z.string().min(1).optional().meta({ label: 'La prova', widget: 'textarea' }),
    linkLabel: z.string().min(1).meta({ label: 'Testo del bottone' }),
    work: workSlugSchema.optional().meta({ label: 'Il caso da mostrare', hint: 'Il bottone porta alla sua pagina' }),
    url: ctaSchema.shape.url.optional().meta({
      label: 'Collegamento',
      hint: 'Al posto del caso: un percorso del sito, come /contatti, o un indirizzo completo',
    }),
  })
  .refine(({ work, url }) => (work === undefined) !== (url === undefined), {
    path: ['url'],
    message: 'Il bottone porta a un caso o a un collegamento: compila uno dei due campi, e uno solo',
  })

export function problemsSectionSchema() {
  return z.strictObject({
    section: z.literal('problems'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    hint: z.string().min(1).meta({ label: 'Invito a scegliere' }),
    back: z.string().min(1).meta({ label: 'Ritorno all’elenco', hint: 'Sul telefono, quando una frase è scelta' }),
    items: z.array(problemSchema).min(2).max(4).meta({ label: 'Le frasi' }),
  })
}
