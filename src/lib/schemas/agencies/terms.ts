import { z } from 'astro/zod'

const sideSchema = z.strictObject({
  title: z.string().min(1).meta({ label: 'La sua metà del titolo', hint: 'Si accende quando il lato è in vista' }),
  button: z.string().min(1).meta({ label: 'Bottone' }),
  caption: z.string().min(1).meta({ label: 'Didascalia', hint: 'Sotto il fondale' }),
})

const termSchema = z.strictObject({
  title: z.string().min(1).meta({ label: 'Titolo' }),
  text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
})

export function termsSectionSchema() {
  return z.strictObject({
    section: z.literal('terms'),
    eyebrow: z.string().optional().meta({ label: 'Occhiello' }),
    sides: z
      .strictObject({
        legend: z.string().min(1).meta({ label: 'Nome dei bottoni', hint: 'Lo legge chi usa un lettore di schermo' }),
        front: sideSchema.meta({ label: 'Davanti' }),
        back: sideSchema.meta({ label: 'Dietro' }),
      })
      .meta({ label: 'I due lati del fondale' }),
    site: z
      .strictObject({
        logo: z.string().min(1).meta({ label: 'Logo' }),
        menu: z.array(z.string().min(1)).min(1).meta({ label: 'Le voci del menu' }),
        mobileMenu: z.string().min(1).meta({ label: 'Il menu sul telefono' }),
        title: z.string().min(1).meta({ label: 'Titolo' }),
        footer: z.string().min(1).meta({ label: 'Il piè di pagina' }),
      })
      .meta({ label: 'Il sito del cliente, davanti' }),
    items: z.array(termSchema).min(1).max(4).meta({ label: 'Le garanzie, dietro' }),
  })
}
