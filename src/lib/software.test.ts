import { describe, expect, it, vi } from 'vitest'

import { loadLocalizedSections } from '@/lib/content/localized-sections'
import { assertSituationWorks, getSoftwareSections, unlistedSituationWorks } from '@/lib/software'

vi.mock('@/lib/content/localized-sections')

const works = {
  section: 'works' as const,
  title: 'Software già al lavoro',
  items: [{ work: 'pmli' }, { work: 'buondy' }],
}
const situation = (work?: string) => ({ title: 'Una situazione', text: 'Il suo testo.', ...(work ? { work } : {}) })
const situations = (...linked: (string | undefined)[]) => ({
  section: 'situations' as const,
  title: 'Ti riconosci in una di queste?',
  hint: 'Scegline una',
  items: linked.map(situation),
  empty: { text: 'Scrivimi:', link: { label: 'scrivimi', url: '/contatti' } },
})

describe('getSoftwareSections', () => {
  it('reads every section of the software page in the requested locale', async () => {
    const pick = vi.fn((id: string) => ({ section: id }))
    vi.mocked(loadLocalizedSections).mockResolvedValue({ pick } as never)

    const sections = await getSoftwareSections('it')

    expect(loadLocalizedSections).toHaveBeenCalledWith('software', 'it')
    expect(Object.keys(sections)).toEqual(['hero', 'situations', 'works', 'steps', 'features', 'contact'])
  })
})

describe('the situations and their works', () => {
  it('accept situations without a work or with a work of the works section', () => {
    const sections = { situations: situations(undefined, 'pmli', 'buondy'), works }
    expect(unlistedSituationWorks(sections)).toEqual([])
    expect(() => assertSituationWorks(sections)).not.toThrow()
  })

  it('reject a situation pointing to a work the section does not show', () => {
    const sections = { situations: situations('pmli', 'abc-monitor'), works }
    expect(unlistedSituationWorks(sections)).toEqual(['abc-monitor'])
    expect(() => assertSituationWorks(sections)).toThrow(/abc-monitor/)
  })
})
