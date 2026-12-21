import { z } from 'astro/zod'

export function emailSectionSchema() {
  return z.strictObject({
    section: z.literal('email'),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    text: z.string().min(1).meta({ label: 'Frase', hint: 'Seguita dall’indirizzo email del sito' }),
  })
}
