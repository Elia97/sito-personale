import { describe, expect, it, vi } from 'vitest'

import { loadLocalizedSections } from '@/lib/content/localized-sections'
import { getMessageSentSections } from '@/lib/message-sent'

vi.mock('@/lib/content/localized-sections')

describe('getMessageSentSections', () => {
  it('reads every section of the message-sent page in the requested locale', async () => {
    const pick = vi.fn((id: string) => ({ section: id }))
    vi.mocked(loadLocalizedSections).mockResolvedValue({ pick } as never)

    const sections = await getMessageSentSections('it')

    expect(loadLocalizedSections).toHaveBeenCalledWith('messageSent', 'it')
    expect(Object.keys(sections)).toEqual(['hero', 'steps'])
  })
})
