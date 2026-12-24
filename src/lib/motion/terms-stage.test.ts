// @vitest-environment happy-dom

import { installMotionEnv, type MotionEnv, placeAt, pointerAt } from '@test/helpers/motion-env'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { bindTermsStage } from '@/lib/motion/terms-stage'

const PAGE = `
  <section data-terms>
    <div data-terms-pin>
      <button data-terms-side="front" aria-pressed="true">Davanti</button>
      <button data-terms-side="back" aria-pressed="false">Dietro le quinte</button>
      <div data-terms-set></div>
    </div>
  </section>`

const SCREEN = 800
const TRACK = 2560
const scrollTo = vi.fn()

let env: MotionEnv

const find = (selector: string): HTMLElement => document.querySelector<HTMLElement>(selector) as HTMLElement
const root = (): HTMLElement => find('[data-terms]')
const pin = (): HTMLElement => find('[data-terms-pin]')
const button = (side: string): HTMLElement => find(`[data-terms-side="${side}"]`)
const drawn = (name: string): number => Number(pin().style.getPropertyValue(name))
const pressed = (): string | undefined => find('[aria-pressed="true"]').dataset.termsSide

const fix = (element: HTMLElement, name: 'offsetHeight' | 'offsetTop', value: number): void => {
  Object.defineProperty(element, name, { configurable: true, value })
}

function scrollInto(progress: number): void {
  placeAt(root(), { left: 0, top: -progress * (TRACK - SCREEN), width: 1440, height: TRACK })
  window.dispatchEvent(new Event('scroll'))
}

function open({ pinned = true, reduced = false, fine = true, margin = 40, progress = 0 } = {}): void {
  env = installMotionEnv({ reduced, fine })
  vi.stubGlobal('scrollTo', scrollTo)
  document.body.innerHTML = PAGE
  if (pinned) pin().style.cssText = 'position: sticky; top: 0px'
  fix(root(), 'offsetHeight', TRACK)
  fix(pin(), 'offsetHeight', SCREEN)
  fix(find('[data-terms-set]'), 'offsetTop', margin)
  scrollInto(progress)
  bindTermsStage()
}

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
  scrollTo.mockClear()
})

describe('bindTermsStage, while the section is pinned', () => {
  it('turns the set with the scroll and says which side is in sight', () => {
    open()
    expect(drawn('--a')).toBe(-13)
    expect(pressed()).toBe('front')

    scrollInto(1)
    env.runFrames(80)

    expect(drawn('--a')).toBe(191)
    expect(pressed()).toBe('back')
    expect(env.pendingFrames()).toBe(0)
  })

  it('starts from the side the page was left on, without turning', () => {
    open({ progress: 0.9 })
    expect(drawn('--a')).toBe(191)

    env.runFrames(1)
    expect(drawn('--a')).toBe(191)
    expect(env.pendingFrames()).toBe(0)
  })

  it('scrolls to the side a button asks for', () => {
    open()
    button('back').click()
    button('front').click()

    expect(scrollTo.mock.calls).toEqual([
      [{ top: (TRACK - SCREEN) * 0.88, behavior: 'smooth' }],
      [{ top: 0, behavior: 'smooth' }],
    ])
  })

  it('stops where the section is pinned when it sticks above the screen edge', () => {
    open()
    pin().style.top = '-12px'
    button('front').click()

    expect(scrollTo).toHaveBeenCalledWith({ top: 12, behavior: 'smooth' })
  })
})

describe('bindTermsStage, while the section scrolls with the page', () => {
  it('unpins the section when the set does not fit the screen, and pins it again when it does', () => {
    open({ margin: 4 })
    expect(root().hasAttribute('data-unpinned')).toBe(true)

    fix(find('[data-terms-set]'), 'offsetTop', 40)
    window.dispatchEvent(new Event('resize'))

    expect(root().hasAttribute('data-unpinned')).toBe(false)
  })

  it('turns the set with the buttons, and keeps the side while the page scrolls', () => {
    open({ pinned: false })
    button('back').click()
    env.runFrames(10)
    expect(drawn('--a')).toBeLessThan(191)
    env.runFrames(300)
    scrollInto(0.2)
    env.runFrames(10)

    expect(drawn('--a')).toBe(191)
    expect(pressed()).toBe('back')
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('changes side at once with reduced motion', () => {
    open({ pinned: false, reduced: true })
    button('back').click()
    env.runFrames(1)

    expect(drawn('--a')).toBe(191)
    expect(env.pendingFrames()).toBe(0)
  })

  it('stops following the scroll when reduced motion turns on', () => {
    open({ progress: 0.9 })
    pin().style.position = 'relative'
    env.setMedia({ reduced: true })
    env.runFrames(1)
    scrollInto(0)
    env.runFrames(1)

    expect(pressed()).toBe('back')
    expect(drawn('--p')).toBe(1)
  })
})

describe('bindTermsStage, with the pointer', () => {
  const corner = (type = 'mouse'): PointerEvent => pointerAt('pointermove', window.innerWidth, window.innerHeight, type)

  it('tilts the set towards the pointer and straightens it when the pointer leaves', () => {
    open()
    pin().dispatchEvent(corner())
    env.runFrames(150)
    expect([drawn('--x'), drawn('--y')]).toEqual([1, 1])

    pin().dispatchEvent(pointerAt('pointerleave', 0, 0))
    env.runFrames(150)
    expect([drawn('--x'), drawn('--y')]).toEqual([0, 0])
  })

  it.each([
    ['a finger', {}, 'touch'],
    ['reduced motion', { reduced: true }, 'mouse'],
    ['a coarse pointer', { fine: false }, 'mouse'],
  ])('stays straight with %s', (_name, options, type) => {
    open(options)
    pin().dispatchEvent(corner(type))

    expect(env.pendingFrames()).toBe(0)
  })

  it('stays straight on a narrow screen', () => {
    open()
    env.setMedia({ desktop: false })
    pin().dispatchEvent(corner())

    expect(env.pendingFrames()).toBe(0)
  })
})

describe('bindTermsStage, across page changes', () => {
  it('does nothing on a page without the section', () => {
    env = installMotionEnv()
    document.body.innerHTML = '<main></main>'

    expect(bindTermsStage).not.toThrow()
  })

  it('binds once, and stops before the page is swapped', () => {
    open()
    document.dispatchEvent(new Event('astro:page-load'))
    button('back').click()
    expect(scrollTo).toHaveBeenCalledTimes(1)

    scrollInto(1)
    document.dispatchEvent(new Event('astro:before-swap'))
    scrollInto(0.5)
    button('back').click()

    expect(env.pendingFrames()).toBe(0)
    expect(scrollTo).toHaveBeenCalledTimes(1)
  })
})
