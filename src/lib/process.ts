import { loadLocalizedSections, type SectionedPage } from '@/lib/content/localized-sections'

export type ProcessSections = SectionedPage<'process'>

export async function getProcessSections(locale?: string): Promise<ProcessSections> {
  const { pick } = await loadLocalizedSections('process', locale)

  // INJECTION POINT per `pnpm gen:section` (ts-morph): le sezioni nuove aggiungono qui il
  // loro pick() — il generatore verifica questo letterale di ritorno.
  return {
    hero: pick('hero'),
    steps: pick('steps'),
    livePanel: pick('livePanel'),
    contact: pick('contact'),
  }
}
