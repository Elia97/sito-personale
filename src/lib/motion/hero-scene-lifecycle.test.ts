// @vitest-environment happy-dom

import { drawAll, renderHero, stubCanvas } from '@test/helpers/hero'
import { installMotionEnv, type MotionEnv, placeAt, pointerAt } from '@test/helpers/motion-env'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { bindHeroScene } from '@/lib/motion/hero-scene'

let env: MotionEnv
let drawing: ReturnType<typeof stubCanvas>

beforeEach(() => {
  drawing = stubCanvas()
})

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const move = (): boolean => document.dispatchEvent(pointerAt('pointermove', 1300, 700))

describe('bindHeroScene — reduced motion', () => {
  it('draws the whole thread once, at rest, and does not follow', () => {
    env = installMotionEnv({ reduced: true })
    renderHero()
    bindHeroScene()

    env.runFrames(1)
    expect(drawing.dot).toEqual([1412, 512])
    expect(env.pendingFrames()).toBe(0)

    move()
    document.dispatchEvent(new Event('scroll'))
    expect(env.pendingFrames()).toBe(0)
  })

  it('stops following when it turns on, and starts again when it turns off', () => {
    env = installMotionEnv()
    const { hero } = renderHero()
    bindHeroScene()
    move()
    drawAll(env)

    env.setMedia({ reduced: true })
    env.runFrames(5)
    expect(hero.style.getPropertyValue('--light-x')).toBe('1066.0px')
    move()
    expect(env.pendingFrames()).toBe(0)

    env.setMedia({ reduced: false })
    move()
    drawAll(env)
    expect(hero.style.getPropertyValue('--light-x')).toBe('1300.0px')
  })
})

describe('bindHeroScene — when it draws', () => {
  it('rests while the hero is off screen and resumes when it comes back', () => {
    env = installMotionEnv()
    const { hero } = renderHero()
    bindHeroScene()

    env.intersect(hero, false)
    move()
    expect(env.pendingFrames()).toBe(0)

    env.intersect(hero, true)
    expect(env.pendingFrames()).toBe(1)
  })

  it('does not draw again for a scroll that changes nothing', () => {
    env = installMotionEnv()
    renderHero()
    bindHeroScene()
    drawAll(env)
    const { frames } = drawing

    document.dispatchEvent(new Event('scroll'))
    env.runFrames(3)

    expect(drawing.frames).toBe(frames)
  })
})

describe('bindHeroScene — what makes it draw again', () => {
  it('draws again at the new size', () => {
    env = installMotionEnv()
    const { canvas } = renderHero()
    bindHeroScene()
    drawAll(env)

    placeAt(canvas, { left: 672, top: 0, width: 500, height: 600 })
    env.resize(canvas)
    env.runFrames(1)

    expect([canvas.width, canvas.height]).toEqual([500, 600])
  })

  it('takes the colours of the theme when it changes', async () => {
    env = installMotionEnv()
    const { canvas } = renderHero()
    canvas.style.setProperty('--thread', 'black')
    bindHeroScene()
    drawAll(env)
    expect(drawing.strokes[0]?.color).toBe('black')

    canvas.style.setProperty('--thread', 'white')
    document.documentElement.classList.toggle('dark')
    await vi.waitFor(() => expect(env.pendingFrames()).toBe(1))
    env.runFrames(1)

    expect(drawing.strokes[0]?.color).toBe('white')
    document.documentElement.classList.remove('dark')
  })
})

describe('bindHeroScene — the header', () => {
  it('is clear only at the top of the page', () => {
    env = installMotionEnv()
    const { header } = renderHero()
    const scroll = vi.spyOn(window, 'scrollY', 'get').mockReturnValue(0)
    bindHeroScene()
    expect(header.hasAttribute('data-clear')).toBe(true)

    scroll.mockReturnValue(40)
    document.dispatchEvent(new Event('scroll'))

    expect(header.hasAttribute('data-clear')).toBe(false)
  })

  it('stays as it is on a page without the hero', () => {
    env = installMotionEnv()
    document.body.innerHTML = '<header data-header-tone></header>'

    bindHeroScene()

    expect(document.querySelector('[data-clear]')).toBeNull()
    expect(env.observed()).toEqual([])
  })
})

describe('bindHeroScene — the binding', () => {
  it('starts once, however many times the page loads', () => {
    env = installMotionEnv()
    renderHero()

    bindHeroScene()
    document.dispatchEvent(new Event('astro:page-load'))

    expect(env.observed()).toHaveLength(1)
  })

  it('leaves the page alone without a 2D context', () => {
    env = installMotionEnv()
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    renderHero()

    bindHeroScene()

    expect(env.pendingFrames()).toBe(0)
  })

  it('lets go before the page swaps', () => {
    env = installMotionEnv()
    renderHero()
    bindHeroScene()
    env.runFrames(5)

    document.dispatchEvent(new Event('astro:before-swap'))
    move()

    expect(env.disconnected()).toBe(1)
    expect(env.pendingFrames()).toBe(0)
  })
})
