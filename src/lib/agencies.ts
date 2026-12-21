import { loadLocalizedSections, type SectionedPage } from '@/lib/content/localized-sections'

export type AgenciesSections = SectionedPage<'agencies'>

export async function getAgenciesSections(locale?: string): Promise<AgenciesSections> {
  const { pick } = await loadLocalizedSections('agencies', locale)

  // INJECTION POINT per `pnpm gen:section` (ts-morph): le sezioni nuove aggiungono qui il
  // loro pick() — il generatore verifica questo letterale di ritorno.
  return {
    hero: pick('hero'),
    terms: pick('terms'),
    steps: pick('steps'),
    panel: pick('panel'),
    caseStudy: pick('caseStudy'),
    contact: pick('contact'),
  }
}
