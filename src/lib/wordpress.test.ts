import { describe, expect, it, vi } from 'vitest'

import { loadLocalizedSections } from '@/lib/content/localized-sections'
import { getWordpressSections } from '@/lib/wordpress'

vi.mock('@/lib/content/localized-sections')

describe('getWordpressSections', () => {
  it('reads every section of the page in the requested locale', async () => {
    const pick = vi.fn((id: string) => ({ section: id }))
    vi.mocked(loadLocalizedSections).mockResolvedValue({ pick } as never)

    const sections = await getWordpressSections('it')

    expect(loadLocalizedSections).toHaveBeenCalledWith('wordpress', 'it')
    expect(Object.keys(sections)).toEqual(['hero', 'changes', 'limits', 'steps', 'proof', 'contact'])
  })
})
