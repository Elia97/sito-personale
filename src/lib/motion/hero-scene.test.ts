// @vitest-environment happy-dom

import { installMotionEnv, type MotionEnv, placeAt, pointerAt } from '@test/helpers/motion-env'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { bindHeroScene, easePose, isPoseSettled, pointerToScene } from '@/lib/motion/hero-scene'

const RECT = { left: 100, top: 50, width: 400, height: 200 }
const REST = { x: 0, y: 0, lightX: 70, lightY: 40 }

describe('pointerToScene', () => {
  it('puts the centre at zero and the light in the middle', () => {
    expect(pointerToScene(300, 150, RECT)).toEqual({ x: 0, y: 0, lightX: 50, lightY: 50 })
  })

  it('reaches one at the edges', () => {
    expect(pointerToScene(100, 250, RECT)).toEqual({ x: -1, y: 1, lightX: 0, lightY: 100 })
  })

  it('stays within the edges when the pointer is outside', () => {
    expect(pointerToScene(900, -100, RECT)).toEqual({ x: 1, y: -1, lightX: 100, lightY: 0 })
  })
})

describe('easePose', () => {
  const target = { x: 1, y: -1, lightX: 100, lightY: 0 }

  it('covers a tenth of the way in a frame at 60 Hz', () => {
    expect(easePose(REST, target, 1000 / 60).x).toBeCloseTo(0.1)
  })

  it('covers the same ground in two short frames as in one long one', () => {
    const twice = easePose(easePose(REST, target, 1000 / 120), target, 1000 / 120)

    expect(twice.lightX).toBeCloseTo(easePose(REST, target, 1000 / 60).lightX)
  })

  it('stays put over no time', () => {
    expect(easePose(REST, target, 0)).toEqual(REST)
  })
})

describe('isPoseSettled', () => {
  it('needs both the tilt and the light to be close', () => {
    expect(isPoseSettled({ ...REST, x: 0.0005, lightX: 70.01 }, REST)).toBe(true)
    expect(isPoseSettled({ ...REST, x: 0.01 }, REST)).toBe(false)
    expect(isPoseSettled({ ...REST, lightY: 41 }, REST)).toBe(false)
  })
})

function renderHero(): { hero: HTMLElement; scene: HTMLElement } {
  document.body.innerHTML = '<section data-hero><div data-hero-scene></div></section>'
  const hero = document.querySelector<HTMLElement>('[data-hero]') as HTMLElement
  const scene = document.querySelector<HTMLElement>('[data-hero-scene]') as HTMLElement
  placeAt(hero, { left: 0, top: 0, width: 1000, height: 600 })
  placeAt(scene, { left: 500, top: 100, width: 400, height: 400 })
  return { hero, scene }
}

const poseOf = (scene: HTMLElement): string[] =>
  ['--scene-x', '--scene-y', '--light-x', '--light-y'].map((name) => scene.style.getPropertyValue(name))

let env: MotionEnv

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
})

describe('bindHeroScene — following the pointer', () => {
  it('tilts toward the pointer and moves the light under it', () => {
    env = installMotionEnv()
    const { hero, scene } = renderHero()
    bindHeroScene()

    hero.dispatchEvent(pointerAt('pointermove', 1000, 300))
    env.runFrames(200)

    expect(poseOf(scene)).toEqual(['1.0000', '0.0000', '100.00%', '50.00%'])
    expect(env.pendingFrames()).toBe(0)
  })

  it('moves a step at a time rather than jumping', () => {
    env = installMotionEnv()
    const { hero, scene } = renderHero()
    bindHeroScene()

    hero.dispatchEvent(pointerAt('pointermove', 1000, 300))
    env.runFrames(1, 1000 / 60)

    expect(Number(scene.style.getPropertyValue('--scene-x'))).toBeCloseTo(0.1, 2)
  })

  it('goes back to rest when the pointer leaves', () => {
    env = installMotionEnv()
    const { hero, scene } = renderHero()
    bindHeroScene()
    hero.dispatchEvent(pointerAt('pointermove', 1000, 0))
    env.runFrames(200)

    hero.dispatchEvent(new PointerEvent('pointerleave'))
    env.runFrames(200)

    expect(poseOf(scene)).toEqual(['0.0000', '0.0000', '70.00%', '40.00%'])
  })

  it('ignores touch pointers', () => {
    env = installMotionEnv()
    const { hero } = renderHero()
    bindHeroScene()

    hero.dispatchEvent(pointerAt('pointermove', 1000, 0, 'touch'))

    expect(env.pendingFrames()).toBe(0)
  })
})

describe('bindHeroScene — geometry', () => {
  it('measures again after a scroll', () => {
    env = installMotionEnv()
    const { hero, scene } = renderHero()
    bindHeroScene()
    hero.dispatchEvent(pointerAt('pointermove', 500, 300))
    env.runFrames(200)

    placeAt(hero, { left: 0, top: -300, width: 1000, height: 600 })
    document.dispatchEvent(new Event('scroll'))
    hero.dispatchEvent(pointerAt('pointermove', 500, 300))
    env.runFrames(200)

    expect(scene.style.getPropertyValue('--scene-y')).toBe('1.0000')
  })
})
