import { describe, expect, it, vi } from 'vitest'

import { loadLocalizedSections } from '@/lib/content/localized-sections'
import { getProcessSections } from '@/lib/process'

vi.mock('@/lib/content/localized-sections')

describe('getProcessSections', () => {
  it('reads every section of the process page in the requested locale', async () => {
    const pick = vi.fn((id: string) => ({ section: id }))
    vi.mocked(loadLocalizedSections).mockResolvedValue({ pick } as never)

    const sections = await getProcessSections('it')

    expect(loadLocalizedSections).toHaveBeenCalledWith('process', 'it')
    expect(Object.keys(sections)).toEqual(['hero', 'steps', 'livePanel', 'contact'])
    expect(sections.livePanel).toEqual({ section: 'livePanel' })
  })
})
