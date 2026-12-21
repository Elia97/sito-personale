import { loadLocalizedSections, type SectionedPage } from '@/lib/content/localized-sections'

export type SoftwareSections = SectionedPage<'software'>

export function unlistedSituationWorks({
  situations,
  works,
}: Pick<SoftwareSections, 'situations' | 'works'>): string[] {
  const listed = new Set(works.items.map((item) => item.work))
  return situations.items.flatMap((item) => (item.work && !listed.has(item.work) ? [item.work] : []))
}

export function assertSituationWorks(sections: Pick<SoftwareSections, 'situations' | 'works'>): void {
  const unlisted = unlistedSituationWorks(sections)
  if (unlisted.length > 0) {
    throw new Error(`Le situazioni rimandano a lavori che non sono nella sezione «I lavori»: ${unlisted.join(', ')}`)
  }
}

export async function getSoftwareSections(locale?: string): Promise<SoftwareSections> {
  const { pick } = await loadLocalizedSections('software', locale)

  // INJECTION POINT per `pnpm gen:section` (ts-morph): le sezioni nuove aggiungono qui il
  // loro pick() — il generatore verifica questo letterale di ritorno.
  return {
    hero: pick('hero'),
    situations: pick('situations'),
    works: pick('works'),
    steps: pick('steps'),
    features: pick('features'),
    contact: pick('contact'),
  }
}
