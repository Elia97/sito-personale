// @vitest-environment happy-dom

import { drawAll, renderHero, stubCanvas } from '@test/helpers/hero'
import { installMotionEnv, type MotionEnv, placeAt, pointerAt } from '@test/helpers/motion-env'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { easePose, isPoseSettled } from '@/lib/motion/hero-aim'
import { bindHeroScene } from '@/lib/motion/hero-scene'
import { POINT_COUNT, REST_POSE } from '@/lib/motion/hero-thread'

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

const lightOf = (hero: HTMLElement): string[] =>
  ['--light-x', '--light-y'].map((name) => hero.style.getPropertyValue(name))
const startOfThread = (): [number, number] | undefined => drawing.strokes[0]?.points[0]
const REST_LIGHT = ['1066.0px', '336.0px']

describe('easePose', () => {
  const target = { x: 100, y: 0, near: 1, loose: 1 }

  it('covers the same ground in two short frames as in one long one', () => {
    const twice = easePose(easePose(REST_POSE, target, 1000 / 120), target, 1000 / 120)

    expect(twice.x).toBeCloseTo(easePose(REST_POSE, target, 1000 / 60).x)
  })

  it('stays put over no time', () => {
    expect(easePose(REST_POSE, target, 0)).toEqual(REST_POSE)
  })
})

describe('isPoseSettled', () => {
  it('needs both the place and the blend to be close', () => {
    expect(isPoseSettled({ ...REST_POSE, x: REST_POSE.x + 0.1, near: 0.0001 }, REST_POSE)).toBe(true)
    expect(isPoseSettled({ ...REST_POSE, x: REST_POSE.x + 1 }, REST_POSE)).toBe(false)
    expect(isPoseSettled({ ...REST_POSE, loose: 0.1 }, REST_POSE)).toBe(false)
  })
})

describe('bindHeroScene — the arrival', () => {
  it('draws the thread a stretch at a time, then the rust end and its dot, and stops', () => {
    env = installMotionEnv()
    renderHero()
    bindHeroScene()

    env.runFrames(40)
    expect(drawing.strokes).toHaveLength(1)
    expect(drawing.strokes[0]?.points.length).toBeLessThan(POINT_COUNT / 2)

    drawAll(env)
    expect(drawing.strokes).toHaveLength(2)
    expect(drawing.dot).toEqual([1412, 512])
    expect(drawing.dotRadius).toBe(7)
    expect(env.pendingFrames()).toBe(0)
  })

  it('waits for the curtain between pages to be over', () => {
    env = installMotionEnv()
    renderHero()
    document.documentElement.setAttribute('data-page-transition', 'curtain')
    bindHeroScene()

    env.runFrames(200)
    expect(drawing.frames).toBe(0)

    document.documentElement.removeAttribute('data-page-transition')
    env.runFrames(2)
    expect(drawing.strokes[0]?.points.length).toBeLessThan(20)
  })
})

describe('bindHeroScene — following the pointer', () => {
  it('brings the light under the pointer and undoes the thread on the right', () => {
    env = installMotionEnv()
    const { hero } = renderHero()
    bindHeroScene()
    drawAll(env)

    hero.dispatchEvent(pointerAt('pointermove', 1300, 700))
    env.runFrames(200)

    expect(lightOf(hero)).toEqual(['1300.0px', '700.0px'])
    expect(startOfThread()?.[0]).toBeCloseTo(752, 0)
    expect(env.pendingFrames()).toBe(0)
  })

  it.each([
    ['the pointer leaves the page', () => document.documentElement.dispatchEvent(new PointerEvent('pointerleave'))],
    ['the pointer goes below the hero', () => document.dispatchEvent(pointerAt('pointermove', 1300, 900))],
  ])('goes back to rest when %s', (_, leave) => {
    env = installMotionEnv()
    const { hero } = renderHero()
    bindHeroScene()
    hero.dispatchEvent(pointerAt('pointermove', 1300, 700))
    drawAll(env)

    leave()
    env.runFrames(200)

    expect(lightOf(hero)).toEqual(REST_LIGHT)
  })

  it('ignores touch pointers', () => {
    env = installMotionEnv()
    const { hero } = renderHero()
    bindHeroScene()
    drawAll(env)

    hero.dispatchEvent(pointerAt('pointermove', 1300, 700, 'touch'))

    expect(env.pendingFrames()).toBe(0)
  })

  it('measures again after a scroll, with the pointer where it was', () => {
    env = installMotionEnv()
    const { hero } = renderHero()
    bindHeroScene()
    hero.dispatchEvent(pointerAt('pointermove', 1300, 300))
    drawAll(env)

    placeAt(hero, { left: 0, top: -200, width: 1440, height: 800 })
    document.dispatchEvent(new Event('scroll'))
    env.runFrames(200)

    expect(lightOf(hero)).toEqual(['1300.0px', '500.0px'])
  })
})

describe('bindHeroScene — without a pointer', () => {
  it.each([
    ['below the desktop breakpoint', { desktop: false }],
    ['on a touch screen', { fine: false }],
  ])('undoes the thread with the scroll %s', (_, media) => {
    env = installMotionEnv(media)
    const { hero } = renderHero()
    bindHeroScene()
    drawAll(env)
    expect(startOfThread()?.[1]).not.toBeCloseTo(470, 0)

    placeAt(hero, { left: 0, top: -400, width: 1440, height: 800 })
    document.dispatchEvent(new Event('scroll'))
    env.runFrames(200)

    expect(startOfThread()).toEqual([expect.closeTo(752, 0), expect.closeTo(470, 0)])
  })

  it('draws nothing when the buttons leave no room', () => {
    env = installMotionEnv({ desktop: false })
    renderHero(60)
    bindHeroScene()

    drawAll(env)

    expect(drawing.strokes).toEqual([])
    expect(drawing.dot).toBeNull()
  })
})
