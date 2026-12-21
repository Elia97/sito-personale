// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'

import { bindSiteGalleries, nearestSiteIndex } from '@/lib/motion/site-gallery'

describe('nearestSiteIndex', () => {
  const offsets = [0, 316, 632, 948, 1264]

  it('picks the site whose start is closest to the scroll position', () => {
    expect(nearestSiteIndex(offsets, 0, 1200)).toBe(0)
    expect(nearestSiteIndex(offsets, 400, 1200)).toBe(1)
    expect(nearestSiteIndex(offsets, 900, 1200)).toBe(3)
  })

  it('picks the last site at the end of the track, which cannot reach its start', () => {
    expect(nearestSiteIndex(offsets, 1200, 1200)).toBe(4)
  })

  it('stays on the first site without sites', () => {
    expect(nearestSiteIndex([], 300, 1200)).toBe(0)
  })
})

function renderGallery(scrollWidth = 932): { track: HTMLElement; dots: HTMLElement[] } {
  document.body.innerHTML = `
    <div data-site-gallery>
      <ul data-site-gallery-track><li></li><li></li><li></li></ul>
      <span data-site-gallery-dot></span><span data-site-gallery-dot></span><span data-site-gallery-dot></span>
    </div>`
  const track = document.querySelector<HTMLElement>('[data-site-gallery-track]') as HTMLElement
  for (const [index, item] of [...track.children].entries()) {
    Object.defineProperty(item, 'offsetLeft', { value: index * 316 })
  }
  Object.defineProperty(track, 'scrollWidth', { value: scrollWidth })
  Object.defineProperty(track, 'clientWidth', { value: 366 })
  return { track, dots: [...document.querySelectorAll<HTMLElement>('[data-site-gallery-dot]')] }
}

const activeDots = (dots: HTMLElement[]): boolean[] => dots.map((dot) => dot.hasAttribute('data-active'))

const runFramesNow = (): void => {
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
}

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
})

describe('bindSiteGalleries — the dots', () => {
  it('lights the first dot on load', () => {
    const { dots } = renderGallery()

    bindSiteGalleries()

    expect(activeDots(dots)).toEqual([true, false, false])
  })

  it('moves the light to the site the track scrolled to', () => {
    runFramesNow()
    const { track, dots } = renderGallery()
    bindSiteGalleries()

    track.scrollLeft = 330
    track.dispatchEvent(new Event('scroll'))

    expect(activeDots(dots)).toEqual([false, true, false])
  })

  it('leaves the dots alone while the track stays on the same site', () => {
    runFramesNow()
    const { track, dots } = renderGallery()
    bindSiteGalleries()
    const toggle = vi.spyOn(dots[0] as HTMLElement, 'toggleAttribute')

    track.scrollLeft = 10
    track.dispatchEvent(new Event('scroll'))

    expect(toggle).not.toHaveBeenCalled()
  })
})

describe('bindSiteGalleries — the focus', () => {
  it('brings the site that takes the focus into view inside the track', () => {
    const { track } = renderGallery()
    const scrollTo = vi.fn()
    track.scrollTo = scrollTo
    bindSiteGalleries()

    track.children[2]?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))

    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ left: 632 }))
  })

  it('does not scroll a track that has nothing to scroll, as on desktop', () => {
    const { track } = renderGallery(366)
    const scrollTo = vi.fn()
    track.scrollTo = scrollTo
    bindSiteGalleries()

    track.children[2]?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))

    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('jumps to the focused site without animation when motion is reduced', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('reduce') }))
    const { track } = renderGallery()
    const scrollTo = vi.fn()
    track.scrollTo = scrollTo
    bindSiteGalleries()

    track.children[1]?.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))

    expect(scrollTo).toHaveBeenCalledWith({ left: 316, behavior: 'instant' })
  })
})

describe('bindSiteGalleries — the binding', () => {
  it('measures once per frame, however many scroll events arrive', () => {
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback))
    const { track } = renderGallery()
    bindSiteGalleries()

    track.dispatchEvent(new Event('scroll'))
    track.dispatchEvent(new Event('scroll'))

    expect(frames).toHaveLength(1)
  })

  it('leaves a gallery without its track as it is', () => {
    document.body.innerHTML = '<div data-site-gallery><span data-site-gallery-dot></span></div>'

    bindSiteGalleries()

    expect(document.querySelector('[data-site-gallery]')?.hasAttribute('data-site-gallery-ready')).toBe(false)
  })

  it('binds a gallery once, however many times the page loads', () => {
    const { dots } = renderGallery()

    bindSiteGalleries()
    document.dispatchEvent(new Event('astro:page-load'))

    expect(document.querySelector('[data-site-gallery]')?.hasAttribute('data-site-gallery-ready')).toBe(true)
    expect(activeDots(dots)).toEqual([true, false, false])
  })
})
