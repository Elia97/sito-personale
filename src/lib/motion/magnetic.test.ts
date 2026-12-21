// @vitest-environment happy-dom

import { installMotionEnv, type MotionEnv, placeAt, pointerAt } from '@test/helpers/motion-env'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { bindMagnetic, magneticOffset } from '@/lib/motion/magnetic'

const BUTTON = { left: 100, top: 100, width: 100, height: 40 }

describe('magneticOffset', () => {
  it('stays at zero beyond the reach of the edge', () => {
    expect(magneticOffset({ x: 265, y: 120 }, BUTTON, 64, 8)).toEqual({ x: 0, y: 0 })
    expect(magneticOffset({ x: 150, y: 30 }, BUTTON, 64, 8)).toEqual({ x: 0, y: 0 })
  })

  it('pulls toward the pointer in proportion to its distance from the centre', () => {
    const near = magneticOffset({ x: 170, y: 120 }, BUTTON, 64, 8)
    const far = magneticOffset({ x: 220, y: 120 }, BUTTON, 64, 8)

    expect(near.x).toBeGreaterThan(0)
    expect(far.x).toBeGreaterThan(near.x)
    expect(magneticOffset({ x: 150, y: 120 }, BUTTON, 64, 8)).toEqual({ x: 0, y: 0 })
    expect(magneticOffset({ x: 120, y: 90 }, BUTTON, 64, 8).y).toBeLessThan(0)
  })

  it('reaches the maximum at the end of its reach and never goes beyond it', () => {
    expect(magneticOffset({ x: 264, y: 120 }, BUTTON, 64, 8).x).toBeCloseTo(8)
    const corner = magneticOffset({ x: 240, y: 170 }, BUTTON, 64, 8)

    expect(Math.hypot(corner.x, corner.y)).toBeLessThanOrEqual(8 + 1e-9)
  })
})

function renderButtons(): { plain: HTMLElement; label: HTMLElement; strong: HTMLElement } {
  document.body.innerHTML = `
    <a id="plain" data-magnetic><span data-magnetic-label>Contatti</span></a>
    <button id="strong" data-magnetic="strong">Scrivimi</button>`
  const plain = document.getElementById('plain') as HTMLElement
  const strong = document.getElementById('strong') as HTMLElement
  placeAt(plain, BUTTON)
  placeAt(strong, { left: 600, top: 400, width: 176, height: 176 })
  return { plain, strong, label: plain.querySelector('[data-magnetic-label]') as HTMLElement }
}

const shiftOf = (element: HTMLElement): number[] =>
  element.style.translate === '' ? [0, 0] : element.style.translate.split(' ').map((value) => Number.parseFloat(value))

const move = (x: number, y: number, pointerType?: string): boolean =>
  document.dispatchEvent(pointerAt('pointermove', x, y, pointerType))

let env: MotionEnv

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
})

describe('bindMagnetic — following', () => {
  it('moves the element toward the pointer and its label further on', () => {
    env = installMotionEnv()
    const { plain, label } = renderButtons()
    bindMagnetic()

    move(220, 120)
    env.runFrames(60)

    const [x = 0] = shiftOf(plain)
    expect(x).toBeGreaterThan(4)
    expect(shiftOf(label)[0]).toBeCloseTo(x / 2, 1)
  })

  it('reaches further for the strong variant', () => {
    env = installMotionEnv()
    const { plain, strong } = renderButtons()
    placeAt(plain, { left: 600, top: 400, width: 176, height: 176 })
    placeAt(strong, { left: 600, top: 400, width: 176, height: 176 })
    bindMagnetic()

    move(846, 488)
    env.runFrames(60)

    expect(shiftOf(plain)).toEqual([0, 0])
    expect(shiftOf(strong)[0]).toBeGreaterThan(10)
  })

  it('ignores touch pointers', () => {
    env = installMotionEnv()
    const { plain } = renderButtons()
    bindMagnetic()

    move(220, 120, 'touch')

    expect(env.pendingFrames()).toBe(0)
    expect(plain.style.translate).toBe('')
  })

  it('stops asking for frames once everything is still', () => {
    env = installMotionEnv()
    renderButtons()
    bindMagnetic()

    move(220, 120)
    env.runFrames(120)

    expect(env.pendingFrames()).toBe(0)
  })
})

describe('bindMagnetic — release', () => {
  it('springs back past the rest point and clears the inline style', () => {
    env = installMotionEnv()
    const { plain, label } = renderButtons()
    bindMagnetic()
    move(220, 120)
    env.runFrames(60)

    move(500, 120)
    const trail: number[] = []
    for (let frame = 0; frame < 90; frame += 1) {
      env.runFrames()
      trail.push(shiftOf(plain)[0] ?? 0)
    }

    expect(Math.min(...trail)).toBeLessThan(0)
    expect(plain.style.translate).toBe('')
    expect(label.style.translate).toBe('')
  })

  it('lets go when the pointer leaves the window', () => {
    env = installMotionEnv()
    const { plain } = renderButtons()
    bindMagnetic()
    move(220, 120)
    env.runFrames(60)

    document.documentElement.dispatchEvent(new PointerEvent('pointerleave'))
    env.runFrames(90)

    expect(plain.style.translate).toBe('')
  })

  it('measures again after a scroll, without counting its own shift', () => {
    env = installMotionEnv()
    const { plain } = renderButtons()
    bindMagnetic()
    move(220, 120)
    env.runFrames(60)
    const [x = 0] = shiftOf(plain)
    placeAt(plain, { ...BUTTON, left: BUTTON.left + x })

    document.dispatchEvent(new Event('scroll'))
    env.runFrames(10)
    expect(shiftOf(plain)[0]).toBeCloseTo(x, 1)

    placeAt(plain, { ...BUTTON, top: 900 })
    window.dispatchEvent(new Event('resize'))
    env.runFrames(90)
    expect(plain.style.translate).toBe('')
  })
})
