import { z } from 'astro/zod'

export const LIMIT_SIDES = ['tu', 'io'] as const
export type LimitSide = (typeof LIMIT_SIDES)[number]

const sideSchema = z.strictObject({
  word: z.string().min(1).max(3).meta({ label: 'La parola grande', hint: 'Minuscola: «Io» si legge «lo»' }),
  label: z.string().min(1).meta({ label: 'Come lo fa', hint: 'Sopra la risposta, come «Dal pannello»' }),
})

const requestSchema = z.strictObject({
  request: z.string().min(1).meta({ label: 'La richiesta' }),
  who: z.enum(LIMIT_SIDES).meta({ label: 'A chi tocca' }),
  answer: z.string().min(1).meta({ label: 'La risposta', widget: 'textarea' }),
})

export function limitsSectionSchema() {
  return z.strictObject({
    section: z.literal('limits'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    hint: z.string().min(1).meta({ label: 'Invito a scegliere' }),
    sides: z
      .strictObject({
        tu: sideSchema.meta({ label: 'Chi ha il sito' }),
        io: sideSchema.meta({ label: 'Chi lo sviluppa' }),
      })
      .meta({ label: 'Le due parole' }),
    items: z.array(requestSchema).min(2).max(6).meta({ label: 'Le richieste' }),
  })
}
