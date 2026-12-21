import { describe, expect, it, vi } from 'vitest'

import { getContactPageSections } from '@/lib/contact-page'
import { loadLocalizedSections } from '@/lib/content/localized-sections'

vi.mock('@/lib/content/localized-sections')

describe('getContactPageSections', () => {
  it('reads every section of the contact page in the requested locale', async () => {
    const pick = vi.fn((id: string) => ({ section: id }))
    vi.mocked(loadLocalizedSections).mockResolvedValue({ pick } as never)

    const sections = await getContactPageSections('it')

    expect(loadLocalizedSections).toHaveBeenCalledWith('contactPage', 'it')
    expect(Object.keys(sections)).toEqual(['hero', 'email'])
  })
})
