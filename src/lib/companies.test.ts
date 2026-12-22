import { describe, expect, it, vi } from 'vitest'

import { getCompaniesSections } from '@/lib/companies'
import { loadLocalizedSections } from '@/lib/content/localized-sections'

vi.mock('@/lib/content/localized-sections')

describe('getCompaniesSections', () => {
  it('reads every section of the companies page in the requested locale', async () => {
    const pick = vi.fn((id: string) => ({ section: id }))
    vi.mocked(loadLocalizedSections).mockResolvedValue({ pick } as never)

    const sections = await getCompaniesSections('it')

    expect(loadLocalizedSections).toHaveBeenCalledWith('companies', 'it')
    expect(Object.keys(sections)).toEqual(['hero', 'problems', 'guarantees', 'pricing', 'contact'])
  })
})
