import { z } from 'astro/zod'

const viewSchema = z.strictObject({
  label: z.string().min(1).meta({ label: 'Etichetta' }),
  shortLabel: z.string().min(1).optional().meta({ label: 'Etichetta corta', hint: 'Per il telefono' }),
})

const termSchema = z.strictObject({
  title: z.string().min(1).meta({ label: 'Titolo' }),
  text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
})

export function termsSectionSchema() {
  return z.strictObject({
    section: z.literal('terms'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    title: z.string().min(1).meta({ label: 'Titolo' }),
    views: z
      .strictObject({
        legend: z
          .string()
          .min(1)
          .meta({ label: 'Nome dell’interruttore', hint: 'Lo legge chi usa un lettore di schermo' }),
        client: viewSchema.meta({ label: 'La vista del cliente' }),
        agency: viewSchema.meta({ label: 'La vista dell’agenzia' }),
      })
      .meta({ label: 'L’interruttore' }),
    site: z
      .strictObject({
        logo: z.string().min(1).meta({ label: 'Logo' }),
        menu: z.array(z.string().min(1)).min(1).meta({ label: 'Le voci del menu' }),
        mobileMenu: z.string().min(1).meta({ label: 'Il menu sul telefono' }),
        title: z.string().min(1).meta({ label: 'Titolo' }),
        labels: z
          .array(z.string().min(1))
          .min(1)
          .meta({ label: 'Le etichette dell’agenzia', hint: 'Compaiono solo nella vista dell’agenzia' }),
        footer: z.string().min(1).meta({ label: 'Il piè di pagina' }),
        credit: z.string().min(1).meta({ label: 'La nota sui crediti', hint: 'Solo nella vista dell’agenzia' }),
      })
      .meta({ label: 'Il sito di prova' }),
    items: z.array(termSchema).min(1).max(4).meta({ label: 'I termini' }),
  })
}
