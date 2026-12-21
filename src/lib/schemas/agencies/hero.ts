import { z } from 'astro/zod'

export function agenciesHeroSectionSchema() {
  return z.strictObject({
    section: z.literal('hero'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    subtitle: z.string().optional().meta({ label: 'Frase', widget: 'textarea' }),
  })
}
