import { getCollection } from 'astro:content'
import { describe, expect, it, vi } from 'vitest'

import type { WorkCategory } from '@/lib/schemas/works'
import { getWorks, pickWorks, publishedWorks, siteHost, type Work, workBreadcrumb, workFilters } from '@/lib/works'

vi.mock('astro:content')

function work(id: string, order: number, categories: WorkCategory[], draft = false): Work {
  return { id, collection: 'works', data: { order, categories, draft } } as unknown as Work
}

describe('publishedWorks', () => {
  it('orders the works by their position, lowest first', () => {
    const works = publishedWorks([work('c', 30, ['software']), work('a', 10, ['siti']), work('b', 20, ['software'])])

    expect(works.map((entry) => entry.id)).toEqual(['a', 'b', 'c'])
  })

  it('leaves the drafts out', () => {
    const works = publishedWorks([work('a', 10, ['software']), work('b', 20, ['software'], true)])

    expect(works.map((entry) => entry.id)).toEqual(['a'])
  })
})

describe('workFilters', () => {
  it('offers only the categories that have a work, in the fixed order', () => {
    const filters = workFilters([
      work('a', 10, ['software']),
      work('b', 20, ['ecommerce', 'siti']),
      work('c', 30, ['software']),
      work('d', 40, ['siti']),
    ])

    expect(filters).toEqual(['siti', 'ecommerce', 'software'])
  })

  it('offers only software when every work is software', () => {
    const works = ['a', 'b', 'c', 'd'].map((id, index) => work(id, index, ['software']))

    expect(workFilters(works)).toEqual(['software'])
  })

  it('offers nothing up to three works, which fit the page without filtering', () => {
    const works = [work('a', 10, ['software']), work('b', 20, ['siti']), work('c', 30, ['ecommerce'])]

    expect(workFilters(works)).toEqual([])
  })
})

describe('getWorks', () => {
  it('reads the works collection and keeps the published ones in order', async () => {
    vi.mocked(getCollection).mockResolvedValue([
      work('b', 20, ['software']),
      work('a', 10, ['software'], true),
    ] as never)

    const works = await getWorks()

    expect(getCollection).toHaveBeenCalledWith('works')
    expect(works.map((entry) => entry.id)).toEqual(['b'])
  })
})

describe('workBreadcrumb', () => {
  it('leads from the home to the list of works and to the case', () => {
    const entry = { id: 'pmli', collection: 'works', data: { title: 'PMLI' } } as unknown as Work

    const trail = workBreadcrumb(entry, 'it')

    expect(trail).toHaveLength(3)
    expect(trail.at(-1)?.name).toBe('PMLI')
    expect(trail.at(-1)?.url).toContain('/lavori/pmli')
  })
})

describe('siteHost', () => {
  it('keeps only the domain of the address', () => {
    expect(siteHost('https://atc.srl/it/prodotti?x=1')).toBe('atc.srl')
  })

  it('drops the www prefix', () => {
    expect(siteHost('https://www.ogunsequipment.com')).toBe('ogunsequipment.com')
  })
})

describe('pickWorks', () => {
  const works = [work('a', 10, ['siti']), work('b', 20, ['software']), work('c', 30, ['software'])]

  it('returns the works in the order of the slugs', () => {
    expect(pickWorks(works, ['c', 'a']).map((entry) => entry.id)).toEqual(['c', 'a'])
  })

  it('fails the build on a slug that is not published', () => {
    expect(() => pickWorks(works, ['a', 'missing'])).toThrow('missing')
  })
})
