import { loadLocalizedSections, type SectionedPage } from '@/lib/content/localized-sections'

export type CompaniesSections = SectionedPage<'companies'>

export async function getCompaniesSections(locale?: string): Promise<CompaniesSections> {
  const { pick } = await loadLocalizedSections('companies', locale)

  // INJECTION POINT per `pnpm gen:section` (ts-morph): le sezioni nuove aggiungono qui il
  // loro pick() — il generatore verifica questo letterale di ritorno.
  return {
    hero: pick('hero'),
    problems: pick('problems'),
    guarantees: pick('guarantees'),
    pricing: pick('pricing'),
    contact: pick('contact'),
  }
}
