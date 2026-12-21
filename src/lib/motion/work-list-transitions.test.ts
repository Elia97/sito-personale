// @vitest-environment happy-dom
import { openIds, render, type WorkListPage } from '@test/helpers/work-list-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { bindWorkList, toggleWork } from '@/lib/motion/work-list'

const media = vi.hoisted(() => ({ reduced: true, desktop: true }))

vi.mock('@/lib/motion/media-queries', () => ({
  prefersReducedMotion: () => media.reduced,
  isDesktopViewport: () => media.desktop,
}))

type Transition = { finished: Promise<void>; ready: Promise<void> }

function fakeTransition(
  finished: Promise<void> = Promise.resolve(),
  ready: Promise<void> = Promise.resolve(),
): (update: () => void) => Transition {
  return (update) => {
    update()
    return { finished, ready }
  }
}

afterEach(() => {
  media.reduced = true
  media.desktop = true
  Reflect.deleteProperty(document, 'startViewTransition')
})

describe('the transition around a change', () => {
  let page: WorkListPage
  beforeEach(() => {
    page = render()
    media.reduced = false
  })

  it('runs the change inside the transition scoped to the list, naming the works only while it runs', async () => {
    const names: string[] = []
    const scoped = fakeTransition()
    Object.assign(page.list, {
      startViewTransition: (update: () => void) => {
        names.push(page.get('pmli').style.getPropertyValue('view-transition-name'))
        return scoped(update)
      },
    })

    await toggleWork(page.list, page.get('pmli'))

    expect(names).toEqual(['work-1'])
    expect(openIds(page.list)).toEqual(['pmli'])
    expect(page.get('pmli').style.getPropertyValue('view-transition-name')).toBe('')
  })

  it('falls back to the document transition when the list has none of its own', async () => {
    const start = vi.fn(fakeTransition())
    Object.assign(document, { startViewTransition: start })

    await toggleWork(page.list, page.get('pmli'))

    expect(start).toHaveBeenCalledOnce()
    expect(openIds(page.list)).toEqual(['pmli'])
  })

  it('applies the change at once when the browser has no view transitions', async () => {
    await toggleWork(page.list, page.get('pmli'))

    expect(openIds(page.list)).toEqual(['pmli'])
  })

  it('keeps the change and clears the names when the transition is skipped', async () => {
    Object.assign(document, {
      startViewTransition: fakeTransition(Promise.reject(new Error('skipped')), Promise.reject(new Error('skipped'))),
    })

    await toggleWork(page.list, page.get('pmli'))

    expect(openIds(page.list)).toEqual(['pmli'])
    expect(page.get('pmli').style.getPropertyValue('view-transition-class')).toBe('')
  })
})

describe('bindWorkList', () => {
  const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0))
  let page: WorkListPage
  beforeEach(() => {
    page = render()
    bindWorkList()
  })
  afterEach(() => {
    document.dispatchEvent(new Event('astro:before-swap'))
  })

  it('opens a work when its toggle is clicked', async () => {
    page.get('pmli').querySelector<HTMLElement>('[data-work-toggle]')?.click()
    await flush()

    expect(openIds(page.list)).toEqual(['pmli'])
  })

  it('ignores clicks on the list outside a toggle', async () => {
    page.get('pmli').click()
    await flush()

    expect(openIds(page.list)).toEqual(['smoothie'])
  })

  it('filters when an unpressed filter is clicked, and ignores the pressed one', async () => {
    page.filters.querySelector<HTMLElement>('[data-filter="software"]')?.click()
    await flush()
    page.filters.querySelector<HTMLElement>('[data-filter="software"]')?.click()
    page.filters.click()
    await flush()

    expect(page.get('smoothie').hidden).toBe(true)
    expect(document.querySelector('[data-work-status]')?.textContent).toBe('Lavori mostrati: 2')
  })

  it('binds once per page, and again after the page is swapped', async () => {
    bindWorkList()
    document.dispatchEvent(new Event('astro:before-swap'))
    document.dispatchEvent(new Event('astro:page-load'))
    page.get('pmli').querySelector<HTMLElement>('[data-work-toggle]')?.click()
    await flush()

    expect(openIds(page.list)).toEqual(['pmli'])
  })

  it('binds nothing on a page without the list, nor its filters', async () => {
    document.dispatchEvent(new Event('astro:before-swap'))
    document.querySelector('[data-work-filters]')?.remove()
    document.dispatchEvent(new Event('astro:page-load'))
    document.querySelector('[data-work-list]')?.remove()
    document.dispatchEvent(new Event('astro:before-swap'))
    document.dispatchEvent(new Event('astro:page-load'))

    expect(document.querySelector('[data-work-list]')).toBeNull()
  })
})
