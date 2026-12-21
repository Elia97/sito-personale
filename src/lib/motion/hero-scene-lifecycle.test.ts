// @vitest-environment happy-dom

import { installMotionEnv, type MediaState, type MotionEnv, placeAt, pointerAt } from '@test/helpers/motion-env'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { bindHeroScene } from '@/lib/motion/hero-scene'

function renderHero(): { hero: HTMLElement; scene: HTMLElement } {
  document.body.innerHTML = '<section data-hero><div data-hero-scene></div></section>'
  const hero = document.querySelector<HTMLElement>('[data-hero]') as HTMLElement
  const scene = document.querySelector<HTMLElement>('[data-hero-scene]') as HTMLElement
  placeAt(hero, { left: 0, top: 0, width: 1000, height: 600 })
  placeAt(scene, { left: 500, top: 100, width: 400, height: 400 })
  return { hero, scene }
}

const tilt = (hero: HTMLElement): boolean => hero.dispatchEvent(pointerAt('pointermove', 1000, 0))

let env: MotionEnv

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
})

describe('bindHeroScene — when it runs', () => {
  it.each<[string, Partial<MediaState>]>([
    ['with reduced motion', { reduced: true }],
    ['without a fine pointer', { fine: false }],
    ['below the desktop breakpoint', { desktop: false }],
  ])('stays off %s', (_, media) => {
    env = installMotionEnv(media)
    const { hero } = renderHero()
    bindHeroScene()

    tilt(hero)

    expect(env.pendingFrames()).toBe(0)
    expect(env.observed()).toEqual([])
  })

  it('switches off and clears the scene when the viewport drops below desktop', () => {
    env = installMotionEnv()
    const { hero, scene } = renderHero()
    bindHeroScene()
    tilt(hero)
    env.runFrames(10)

    env.setMedia({ desktop: false })

    expect(scene.getAttribute('style') ?? '').toBe('')
    expect(env.pendingFrames()).toBe(0)
  })

  it('stops when reduced motion turns on, and starts again when it turns off', () => {
    env = installMotionEnv()
    const { hero, scene } = renderHero()
    bindHeroScene()

    env.setMedia({ reduced: true })
    tilt(hero)
    expect(env.pendingFrames()).toBe(0)

    env.setMedia({ reduced: false })
    tilt(hero)
    env.runFrames(10)
    expect(scene.style.getPropertyValue('--scene-x')).not.toBe('')
  })
})

describe('bindHeroScene — off screen', () => {
  it('pauses while the section is off screen and resumes when it comes back', () => {
    env = installMotionEnv()
    const { hero, scene } = renderHero()
    bindHeroScene()
    tilt(hero)

    env.intersect(hero, false)
    expect(env.pendingFrames()).toBe(0)
    tilt(hero)
    expect(env.pendingFrames()).toBe(0)

    env.intersect(hero, true)
    env.runFrames(200)
    expect(scene.style.getPropertyValue('--scene-x')).toBe('1.0000')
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

  it('leaves a section without its scene alone', () => {
    env = installMotionEnv()
    document.body.innerHTML = '<section data-hero></section>'

    bindHeroScene()

    expect(env.observed()).toEqual([])
  })

  it('clears the scene and lets go before the page swaps', () => {
    env = installMotionEnv()
    const { hero, scene } = renderHero()
    bindHeroScene()
    tilt(hero)
    env.runFrames(5)

    document.dispatchEvent(new Event('astro:before-swap'))
    tilt(hero)

    expect(scene.getAttribute('style') ?? '').toBe('')
    expect(env.disconnected()).toBe(1)
    expect(env.pendingFrames()).toBe(0)
  })
})
