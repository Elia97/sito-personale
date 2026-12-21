import { describe, expect, it, vi } from 'vitest'

import { getAgenciesSections } from '@/lib/agencies'
import { loadLocalizedSections } from '@/lib/content/localized-sections'

vi.mock('@/lib/content/localized-sections')

describe('getAgenciesSections', () => {
  it('reads every section of the agencies page in the requested locale', async () => {
    const pick = vi.fn((id: string) => ({ section: id }))
    vi.mocked(loadLocalizedSections).mockResolvedValue({ pick } as never)

    const sections = await getAgenciesSections('it')

    expect(loadLocalizedSections).toHaveBeenCalledWith('agencies', 'it')
    expect(Object.keys(sections)).toEqual(['hero', 'terms', 'steps', 'panel', 'caseStudy', 'contact'])
    expect(sections.steps).toEqual({ section: 'steps' })
  })
})
