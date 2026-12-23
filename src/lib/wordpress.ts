import { loadLocalizedSections, type SectionedPage } from '@/lib/content/localized-sections'

export type WordpressSections = SectionedPage<'wordpress'>

export async function getWordpressSections(locale?: string): Promise<WordpressSections> {
  const { pick } = await loadLocalizedSections('wordpress', locale)

  // INJECTION POINT per `pnpm gen:section` (ts-morph): le sezioni nuove aggiungono qui il
  // loro pick() — il generatore verifica questo letterale di ritorno.
  return {
    hero: pick('hero'),
    changes: pick('changes'),
    limits: pick('limits'),
    steps: pick('steps'),
    proof: pick('proof'),
    contact: pick('contact'),
  }
}
