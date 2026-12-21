import { loadLocalizedSections, type SectionedPage } from '@/lib/content/localized-sections'

export type ContactPageSections = SectionedPage<'contactPage'>

export async function getContactPageSections(locale?: string): Promise<ContactPageSections> {
  const { pick } = await loadLocalizedSections('contactPage', locale)

  // INJECTION POINT per `pnpm gen:section` (ts-morph): le sezioni nuove aggiungono qui il
  // loro pick() — il generatore verifica questo letterale di ritorno.
  return {
    hero: pick('hero'),
    email: pick('email'),
  }
}
