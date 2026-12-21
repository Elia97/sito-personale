// @vitest-environment happy-dom

import { part, STEPS, selected } from '@test/helpers/steps-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { bindSteps, scrollStepIndex } from '@/lib/motion/steps'

const PIN_HEIGHT = 700
const DISTANCE = 600

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
})

function renderScrollSteps(
  position: 'sticky' | 'static',
  distance = DISTANCE,
): { root: HTMLElement; scrollTo: (top: number) => void } {
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
  const steps = STEPS.replace('<div data-steps>', '<div data-steps data-steps-scroll>')
  document.body.innerHTML = `<section data-steps-track><div data-steps-pin style="position: ${position}; top: 96px">${steps}</div></section>`
  const track = part(document, '[data-steps-track]')
  const pin = part(document, '[data-steps-pin]')
  Object.defineProperty(pin, 'offsetHeight', { value: PIN_HEIGHT })
  let top = 96
  track.getBoundingClientRect = () => ({ top, height: PIN_HEIGHT + distance }) as DOMRect
  bindSteps()
  return {
    root: part(document, '[data-steps]'),
    scrollTo: (next: number) => {
      top = 96 - next
      window.dispatchEvent(new Event('scroll'))
    },
  }
}

describe('scrollStepIndex', () => {
  it('splits the pinned distance into one stretch per step', () => {
    expect(scrollStepIndex(0, 5)).toBe(0)
    expect(scrollStepIndex(0.2, 5)).toBe(1)
    expect(scrollStepIndex(0.99, 5)).toBe(4)
  })

  it('stays on the first and the last step outside the pinned distance', () => {
    expect(scrollStepIndex(-0.5, 5)).toBe(0)
    expect(scrollStepIndex(1.5, 5)).toBe(4)
  })

  it('stays on zero without steps or progress', () => {
    expect(scrollStepIndex(0.5, 0)).toBe(0)
    expect(scrollStepIndex(Number.NaN, 5)).toBe(0)
  })
})

describe('bindSteps — scroll', () => {
  it('lights the step of the stretch being scrolled while the section is pinned', () => {
    const { root, scrollTo } = renderScrollSteps('sticky')

    scrollTo(DISTANCE / 2)

    expect(selected(root)).toBe(1)
    expect(part(root, '[data-steps-status]').textContent).toBe('Passo 2 di 3')
  })

  it('leaves the steps alone when the section is not pinned', () => {
    const { root, scrollTo } = renderScrollSteps('static')

    scrollTo(DISTANCE)

    expect(selected(root)).toBe(0)
  })

  it('leaves the steps alone when the section is no taller than its pinned part', () => {
    const { root, scrollTo } = renderScrollSteps('sticky', 0)

    scrollTo(DISTANCE)

    expect(selected(root)).toBe(0)
  })

  it('reads the scroll once per frame', () => {
    const frames: FrameRequestCallback[] = []
    const { root, scrollTo } = renderScrollSteps('sticky')
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => frames.push(callback))

    scrollTo(DISTANCE / 2)
    scrollTo(DISTANCE - 1)
    for (const frame of frames) frame(0)

    expect(frames).toHaveLength(1)
    expect(selected(root)).toBe(2)
  })

  it('needs the pinned section around it to follow the scroll', () => {
    document.body.innerHTML = STEPS.replace('<div data-steps>', '<div data-steps data-steps-scroll>')
    bindSteps()

    window.dispatchEvent(new Event('scroll'))

    expect(selected(part(document, '[data-steps]'))).toBe(0)
  })
})
