import { describe, expect, it } from 'vitest'

import {
  boardBeside,
  boardInside,
  POINT_COUNT,
  REST_POSE,
  RUST_START,
  smoothstep,
  threadPoints,
} from '@/lib/motion/hero-thread'

const UNTANGLED = { x: 1280, y: 700, near: 1, loose: 0 }
const TANGLED = { x: 100, y: 400, near: 1, loose: 0 }

const edges = (points: ReadonlyArray<{ x: number; y: number }>) => ({
  left: Math.min(...points.map(({ x }) => x)),
  right: Math.max(...points.map(({ x }) => x)),
  top: Math.min(...points.map(({ y }) => y)),
  bottom: Math.max(...points.map(({ y }) => y)),
})

describe('threadPoints', () => {
  it('draws only the first points while the thread is on its way', () => {
    expect(threadPoints(REST_POSE)).toHaveLength(POINT_COUNT)
    expect(threadPoints(REST_POSE, 40)).toEqual(threadPoints(REST_POSE).slice(0, 40))
  })

  it('at rest keeps the tangle on the left of a page already drawn', () => {
    const points = threadPoints(REST_POSE)

    expect(edges(points.slice(0, 400)).right).toBeLessThan(1000)
    expect(points.at(-1)).toEqual({ x: 1412, y: 512 })
  })

  it('comes undone into a straight line with the pointer on the right', () => {
    const lead = threadPoints(UNTANGLED).slice(0, 700)

    expect(edges(lead).bottom - edges(lead).top).toBeLessThan(1)
  })

  it('goes back into one big tangle with the pointer on the left', () => {
    const { left, right } = edges(threadPoints(TANGLED).slice(0, 2000))

    expect(left).toBeGreaterThan(800)
    expect(right - left).toBeGreaterThan(400)
  })

  it('comes undone with the scroll as it does with the pointer', () => {
    const scrolled = threadPoints({ ...REST_POSE, loose: 1 })

    expect(scrolled[0]).toEqual({ x: 752, y: 470 })
  })

  it('shies away from the pointer, and only near it', () => {
    const pointer = { x: 1280, y: 560, near: 1, loose: 0 }
    const calm = threadPoints({ ...REST_POSE, loose: 1 })
    const shifts = threadPoints(pointer).map(({ x, y }, index) =>
      Math.hypot(x - (calm[index]?.x ?? 0), y - (calm[index]?.y ?? 0)),
    )

    expect(Math.max(...shifts)).toBeGreaterThan(15)
    expect(shifts[0]).toBeLessThan(0.01)
  })

  it('turns to rust at the button', () => {
    expect(threadPoints({ ...REST_POSE, loose: 1 })[RUST_START]?.y).toBeCloseTo(494, 0)
  })
})

describe('smoothstep', () => {
  it('stays between zero and one', () => {
    expect([-1, 0, 0.5, 1, 2].map(smoothstep)).toEqual([0, 0, 0.5, 1, 1])
  })
})

describe('boardBeside', () => {
  it('keeps the size of the board on a wide hero, around its middle', () => {
    expect(boardBeside(1920, 1080, 912)).toEqual({ scale: 1, x: 960 - 912 - 720, y: 540 - 400 })
  })

  it.each([768, 1024, 1280])('keeps the thread in the right half at %i px', (width) => {
    const { scale, x } = boardBeside(width, 800, 0)

    expect(752 * scale + x).toBeGreaterThan(width / 2)
    expect((1412 + 7) * scale + x).toBeLessThan(width)
  })
})

describe('boardInside', () => {
  it.each([
    [342, 200],
    [342, 116],
    [700, 120],
  ])('fits the whole page in %i×%i', (width, height) => {
    const board = boardInside(width, height)
    const drawn = threadPoints(REST_POSE).map(({ x, y }) => ({
      x: x * board.scale + board.x,
      y: y * board.scale + board.y,
    }))
    const { left, right, top, bottom } = edges(drawn)

    expect(Math.min(left, top)).toBeGreaterThan(0)
    expect(right).toBeLessThan(width)
    expect(bottom).toBeLessThan(height)
  })

  it('shrinks to nothing when there is no room, without turning over', () => {
    expect(boardInside(300, 0).scale).toBe(0)
  })
})
