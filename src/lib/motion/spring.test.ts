import { describe, expect, it } from 'vitest'

import { FOLLOW_SPRING, RELEASE_SPRING } from '@/lib/motion/magnetic'
import { isAtRest, type Point, type Spring, type SpringState, springStep } from '@/lib/motion/spring'

function settle(from: SpringState, target: Point, spring: Spring, seconds: number): SpringState[] {
  const trail: SpringState[] = []
  let state = from
  for (let frame = 0; frame < Math.round(seconds * 60); frame += 1) {
    state = springStep(state, target, spring, 1 / 60)
    trail.push(state)
  }
  return trail
}

const still = (x: number, y = 0): SpringState => ({ x, y, vx: 0, vy: 0 })

describe('springStep', () => {
  it('stays put over no time', () => {
    expect(springStep(still(5), { x: 0, y: 0 }, RELEASE_SPRING, 0)).toEqual(still(5))
  })

  it('springs back past the origin and settles within 0.6 s', () => {
    const trail = settle(still(16, -16), { x: 0, y: 0 }, RELEASE_SPRING, 0.6)

    expect(Math.min(...trail.map((state) => state.x))).toBeLessThan(-3)
    expect(Math.abs(trail.at(-1)?.x ?? Number.NaN)).toBeLessThan(0.1)
    expect(Math.abs(trail.at(-1)?.y ?? Number.NaN)).toBeLessThan(0.1)
  })

  it('follows a target most of the way in 150 ms without overshooting', () => {
    const trail = settle(still(0), { x: 8, y: 0 }, FOLLOW_SPRING, 1)

    expect(trail[8]?.x).toBeGreaterThan(6)
    expect(Math.max(...trail.map((state) => state.x))).toBeLessThanOrEqual(8)
  })

  it('stays stable on a long frame', () => {
    const state = springStep(still(16), { x: 0, y: 0 }, RELEASE_SPRING, 1 / 30)

    expect(Math.abs(state.x)).toBeLessThan(16)
  })
})

describe('isAtRest', () => {
  it('needs both the position and the speed to be still', () => {
    expect(isAtRest(still(0.01), { x: 0, y: 0 })).toBe(true)
    expect(isAtRest(still(1), { x: 0, y: 0 })).toBe(false)
    expect(isAtRest({ x: 0, y: 0, vx: 0, vy: 2 }, { x: 0, y: 0 })).toBe(false)
  })
})
