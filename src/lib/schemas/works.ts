import { imageSchema } from '@elia97/pannello'
import { z } from 'astro/zod'

export const WORK_CATEGORIES = ['siti', 'ecommerce', 'software'] as const
export type WorkCategory = (typeof WORK_CATEGORIES)[number]

const resultSchema = z.strictObject({
  value: z.string().min(1).meta({ label: 'Numero o parola grande', hint: 'Come «PDF», «1 email», «5»' }),
  label: z.string().min(1).meta({ label: 'Che cosa misura' }),
  link: z
    .strictObject({
      label: z.string().min(1).meta({ label: 'Testo del collegamento' }),
      url: z.url({ protocol: /^https?$/ }).meta({ label: 'Indirizzo' }),
    })
    .optional()
    .meta({ label: 'Collegamento sotto il numero' }),
})

const siteSchema = z.strictObject({
  service: z.string().min(1).meta({ label: 'Servizio', hint: 'Come «Sito», «Ecommerce» o «Software»' }),
  name: z.string().min(1).meta({ label: 'Nome del sito' }),
  text: z.string().min(1).meta({ label: 'Una riga', widget: 'textarea' }),
  url: z.url({ protocol: /^https?$/ }).meta({ label: 'Indirizzo', hint: 'Il testo del collegamento è il dominio' }),
  image: imageSchema().optional().meta({
    label: 'Schermata da desktop',
    hint: "Senza, al suo posto c'è la miniatura con il servizio e il nome",
  }),
})

export const worksSchema = z.strictObject({
  title: z.string().min(1).meta({ label: 'Nome del lavoro' }),
  client: z.string().min(1).meta({ label: 'Per chi', hint: 'Come «Per un committente diretto»' }),
  role: z.string().min(1).meta({
    label: 'Il tuo ruolo, in breve',
    hint: 'Come «Analisi e sviluppo»; se il disegno è di altri, lo dice qui',
  }),
  order: z
    .number()
    .int()
    .min(0)
    .meta({ label: 'Posizione nella lista', hint: "Il più basso è il primo, e il primo è aperto all'arrivo" }),
  draft: z.boolean().default(false).meta({ label: 'Bozza', hint: 'Una bozza non compare nella lista e non ha pagina' }),
  kind: z.string().min(1).meta({ label: 'Tipo', hint: 'Come «Software» o «Siti e software»' }),
  status: z.string().min(1).meta({ label: 'Stato', hint: 'Come «in uso» o «in corso»' }),
  categories: z
    .array(z.enum(WORK_CATEGORIES))
    .min(1)
    .meta({ label: 'Filtri', hint: 'I filtri della pagina dei lavori in cui compare' }),
  summary: z.string().min(1).meta({ label: 'Frase della lista', widget: 'textarea' }),
  description: z.string().min(1).meta({ label: 'Frase del caso', widget: 'textarea' }),
  image: imageSchema().optional().meta({
    label: 'Schermata',
    hint: "Senza, al suo posto c'è la miniatura con il tipo e il nome",
  }),
  phoneImage: imageSchema().optional().meta({
    label: 'Schermata da telefono',
    hint: 'Nella testata del caso sul telefono; senza, resta quella da desktop',
  }),
  caption: z.string().optional().meta({ label: 'Didascalia della figura' }),
  problem: z.string().min(1).meta({ label: 'Il problema', widget: 'textarea' }),
  solution: z.string().min(1).meta({ label: 'La soluzione', widget: 'textarea' }),
  results: z.array(resultSchema).min(1).max(3).meta({ label: 'Il risultato' }),
  facts: z
    .strictObject({
      sector: z.string().min(1).meta({ label: 'Settore e anno' }),
      stack: z
        .array(z.string().min(1))
        .min(1)
        .meta({ label: 'Tecnologie', hint: 'Una per voce, come «Astro»: quelle che il codice del lavoro usa' }),
      editors: z.string().min(1).meta({ label: 'Chi aggiorna i contenuti' }),
    })
    .meta({ label: 'I dati' }),
  sites: z
    .strictObject({
      title: z.string().min(1).meta({ label: 'Titolo' }),
      items: z.array(siteSchema).min(1).meta({ label: 'Le schede', hint: 'In ordine di uscita' }),
    })
    .optional()
    .meta({ label: 'I siti', hint: 'Per un caso che raccoglie più siti, come quello di un’agenzia' }),
  contact: z
    .strictObject({
      title: z.string().min(1).meta({ label: 'Domanda' }),
      text: z.string().min(1).meta({ label: 'Testo', widget: 'textarea' }),
      cta: z
        .string()
        .min(1)
        .optional()
        .meta({ label: 'Testo del bottone', hint: 'Senza, «Scrivimi di un lavoro come questo»' }),
    })
    .meta({ label: 'Il contatto in fondo' }),
})
