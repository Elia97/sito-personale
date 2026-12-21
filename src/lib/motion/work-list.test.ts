// @vitest-environment happy-dom
import { openIds, render, type WorkListPage } from '@test/helpers/work-list-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { filterWorks, toggleWork } from '@/lib/motion/work-list'

const media = vi.hoisted(() => ({ reduced: true, desktop: true }))

vi.mock('@/lib/motion/media-queries', () => ({
  prefersReducedMotion: () => media.reduced,
  isDesktopViewport: () => media.desktop,
}))

afterEach(() => {
  media.reduced = true
  media.desktop = true
})

describe('toggleWork', () => {
  let page: WorkListPage
  beforeEach(() => {
    page = render()
  })

  it('opens one work at a time, closing the one that was open', async () => {
    await toggleWork(page.list, page.get('pmli'))

    expect(openIds(page.list)).toEqual(['pmli'])
    expect(page.get('smoothie').querySelector('[data-work-toggle]')?.getAttribute('aria-expanded')).toBe('false')
    expect(page.get('pmli').querySelector('[data-work-toggle]')?.getAttribute('aria-expanded')).toBe('true')
  })

  it('closes the open work when its own toggle is pressed, leaving none open', async () => {
    await toggleWork(page.list, page.get('smoothie'))

    expect(openIds(page.list)).toEqual([])
  })

  it('scrolls the opened work into view below the desktop width, smoothly when motion is allowed', async () => {
    media.desktop = false
    media.reduced = false
    const scroll = vi.fn()
    page.get('pmli').scrollIntoView = scroll

    await toggleWork(page.list, page.get('pmli'))

    expect(scroll).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' })
  })

  it('jumps instead of scrolling smoothly when motion is reduced', async () => {
    media.desktop = false
    const scroll = vi.fn()
    page.get('pmli').scrollIntoView = scroll

    await toggleWork(page.list, page.get('pmli'))

    expect(scroll).toHaveBeenCalledWith({ block: 'start', behavior: 'auto' })
  })
})

describe('filterWorks', () => {
  let page: WorkListPage
  beforeEach(() => {
    page = render()
  })

  it('hides the works outside the category and marks the chosen filter as pressed', async () => {
    await filterWorks(page.list, page.filters, 'software')

    expect(page.get('smoothie').hidden).toBe(true)
    expect(page.get('pmli').hidden).toBe(false)
    expect(page.filters.querySelector('[data-filter="software"]')?.getAttribute('aria-pressed')).toBe('true')
    expect(page.filters.querySelector('[data-filter="all"]')?.getAttribute('aria-pressed')).toBe('false')
  })

  it('opens the first remaining work when the open one is filtered out', async () => {
    await filterWorks(page.list, page.filters, 'software')

    expect(openIds(page.list)).toEqual(['pmli'])
  })

  it('leaves every work closed when none was open before filtering', async () => {
    await toggleWork(page.list, page.get('smoothie'))

    await filterWorks(page.list, page.filters, 'software')

    expect(openIds(page.list)).toEqual([])
  })

  it('brings every work back with «all» and announces how many are shown', async () => {
    await filterWorks(page.list, page.filters, 'siti')
    await filterWorks(page.list, page.filters, 'all')

    expect([...page.list.querySelectorAll<HTMLElement>('[data-work]')].every((work) => !work.hidden)).toBe(true)
    expect(document.querySelector('[data-work-status]')?.textContent).toBe('Lavori mostrati: 3')
  })
})

describe('filterWorks, at the edges', () => {
  let page: WorkListPage
  beforeEach(() => {
    page = render()
  })

  it('closes the open work and opens none when the filter leaves no work', async () => {
    await filterWorks(page.list, page.filters, 'ecommerce')
    page.get('smoothie').removeAttribute('data-categories')

    await filterWorks(page.list, page.filters, 'siti')

    expect(openIds(page.list)).toEqual([])
  })

  it('filters without announcing when the page has no status line', async () => {
    document.querySelector('[data-work-status]')?.remove()

    await filterWorks(page.list, page.filters, 'software')

    expect(page.get('smoothie').hidden).toBe(true)
  })

  it('announces an empty text when the status line has no template', async () => {
    document.querySelector<HTMLElement>('[data-work-status]')?.removeAttribute('data-template')

    await filterWorks(page.list, page.filters, 'software')

    expect(document.querySelector('[data-work-status]')?.textContent).toBe('')
  })
})
