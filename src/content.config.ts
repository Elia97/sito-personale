import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'

import { agenciesCollectionSchema } from '@/lib/schemas/agencies'
import { companiesCollectionSchema } from '@/lib/schemas/companies'
import { contactPageCollectionSchema } from '@/lib/schemas/contact-page'
import { homepageCollectionSchema } from '@/lib/schemas/homepage'
import { messageSentCollectionSchema } from '@/lib/schemas/message-sent'
import { processCollectionSchema } from '@/lib/schemas/process'
import { softwareCollectionSchema } from '@/lib/schemas/software'
import { wordpressCollectionSchema } from '@/lib/schemas/wordpress'
import { worksSchema } from '@/lib/schemas/works'

const homepage = defineCollection({
  loader: glob({
    pattern: '**/*.{yaml,yml}',
    base: './src/content/homepage',
    // Il generateId di default di Astro slugifica i segmenti, onora una chiave `slug` di primo livello
    // e toglie /index — tutte e tre rompono src/lib/content/localized-sections.ts.
    generateId: ({ entry }) => entry.replace(/\.(yaml|yml)$/, ''),
  }),
  schema: homepageCollectionSchema,
})
const works = defineCollection({
  loader: glob({
    pattern: '**/*.{yaml,yml}',
    base: './src/content/works',
    // Il generateId di default minuscolizza i segmenti (en-US → en-us), legge `slug` e toglie /index.
    generateId: ({ entry }) => entry.replace(/\.(yaml|yml)$/, ''),
  }),
  schema: worksSchema,
})
const agencies = defineCollection({
  loader: glob({
    pattern: '**/*.{yaml,yml}',
    base: './src/content/agencies',
    // Il generateId di default minuscolizza i segmenti (en-US → en-us), legge `slug` e toglie /index.
    generateId: ({ entry }) => entry.replace(/\.(yaml|yml)$/, ''),
  }),
  schema: agenciesCollectionSchema,
})
const companies = defineCollection({
  loader: glob({
    pattern: '**/*.{yaml,yml}',
    base: './src/content/companies',
    // Il generateId di default minuscolizza i segmenti (en-US → en-us), legge `slug` e toglie /index.
    generateId: ({ entry }) => entry.replace(/\.(yaml|yml)$/, ''),
  }),
  schema: companiesCollectionSchema,
})
const process = defineCollection({
  loader: glob({
    pattern: '**/*.{yaml,yml}',
    base: './src/content/process',
    // Il generateId di default minuscolizza i segmenti (en-US → en-us), legge `slug` e toglie /index.
    generateId: ({ entry }) => entry.replace(/\.(yaml|yml)$/, ''),
  }),
  schema: processCollectionSchema,
})
const software = defineCollection({
  loader: glob({
    pattern: '**/*.{yaml,yml}',
    base: './src/content/software',
    // Il generateId di default minuscolizza i segmenti (en-US → en-us), legge `slug` e toglie /index.
    generateId: ({ entry }) => entry.replace(/\.(yaml|yml)$/, ''),
  }),
  schema: softwareCollectionSchema,
})
const contactPage = defineCollection({
  loader: glob({
    pattern: '**/*.{yaml,yml}',
    base: './src/content/contact-page',
    // Il generateId di default minuscolizza i segmenti (en-US → en-us), legge `slug` e toglie /index.
    generateId: ({ entry }) => entry.replace(/\.(yaml|yml)$/, ''),
  }),
  schema: contactPageCollectionSchema,
})
const messageSent = defineCollection({
  loader: glob({
    pattern: '**/*.{yaml,yml}',
    base: './src/content/message-sent',
    // Il generateId di default minuscolizza i segmenti (en-US → en-us), legge `slug` e toglie /index.
    generateId: ({ entry }) => entry.replace(/\.(yaml|yml)$/, ''),
  }),
  schema: messageSentCollectionSchema,
})
const wordpress = defineCollection({
  loader: glob({
    pattern: '**/*.{yaml,yml}',
    base: './src/content/wordpress',
    generateId: ({ entry }) => entry.replace(/\.(yaml|yml)$/, ''),
  }),
  schema: wordpressCollectionSchema,
})

export const collections = {
  // INJECTION POINT per `pnpm gen:collection` (ts-morph): il generatore verifica questo
  // letterale di oggetto.
  homepage,
  works,
  agencies,
  companies,
  process,
  software,
  contactPage,
  messageSent,
  wordpress,
}
