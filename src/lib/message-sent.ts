import { loadLocalizedSections, type SectionedPage } from '@/lib/content/localized-sections'

export type MessageSentSections = SectionedPage<'messageSent'>

export async function getMessageSentSections(locale?: string): Promise<MessageSentSections> {
  const { pick } = await loadLocalizedSections('messageSent', locale)

  // INJECTION POINT per `pnpm gen:section` (ts-morph): le sezioni nuove aggiungono qui il
  // loro pick() — il generatore verifica questo letterale di ritorno.
  return {
    hero: pick('hero'),
    steps: pick('steps'),
  }
}
