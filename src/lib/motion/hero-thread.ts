import type { Point } from './spring'

// x e y sono nelle coordinate della tavola da 1440×800, le stesse di ROUTE.
export interface ThreadPose extends Point {
  near: number
  loose: number
}

export interface Board extends Point {
  scale: number
}

export const POINT_COUNT = 2200
export const REST_POSE: ThreadPose = { x: 1066, y: 336, near: 0, loose: 0 }

const REST_TANGLE = 0.31
const FULL_TANGLE = 1.02
const NO_TANGLE = -0.16

const ROUTE: ReadonlyArray<readonly [number, number]> = [
  [752, 470],
  [1000, 470],
  [1000, 236],
  [1356, 236],
  [1356, 566],
  [1000, 566],
  [1000, 284],
  [1361, 284],
  [1316, 284],
  [1316, 330],
  [1044, 330],
  [1044, 356],
  [1250, 356],
  [1250, 382],
  [1044, 382],
  [1044, 424],
  [1180, 424],
  [1180, 438],
  [1044, 438],
  [1044, 452],
  [1140, 452],
  [1140, 466],
  [1044, 466],
  [1044, 494],
  [1176, 494],
  [1176, 530],
  [1044, 530],
  [1044, 512],
  [1412, 512],
]
const CORNER_RADIUS = 10
const CORNER_STEPS = 8
const LEAD_SHARE = 0.38

const BOARD_CENTRE: Point = { x: 720, y: 400 }
const HALF_WIDTH = 700
const EDGE = 6
const PAGE_CENTRE: Point = { x: 1083, y: 401 }
const PAGE_WIDTH = 700
const PAGE_HEIGHT = 366

const lerp = (from: number, to: number, amount: number): number => from + (to - from) * amount
const between = (from: Point, to: Point, amount: number): Point => ({
  x: lerp(from.x, to.x, amount),
  y: lerp(from.y, to.y, amount),
})
const distance = (from: Point, to: Point): number => Math.hypot(to.x - from.x, to.y - from.y)

export const clamp01 = (value: number): number => Math.max(0, Math.min(1, value))

export function smoothstep(value: number): number {
  const t = clamp01(value)
  return t * t * (3 - 2 * t)
}

function bend(before: Point, corner: Point, after: Point): Point[] {
  const incoming = distance(before, corner)
  const outgoing = distance(corner, after)
  const radius = Math.min(CORNER_RADIUS, incoming / 2, outgoing / 2)
  const start = between(corner, before, radius / incoming)
  const end = between(corner, after, radius / outgoing)
  return Array.from({ length: CORNER_STEPS + 1 }, (_, step) => {
    const t = step / CORNER_STEPS
    return between(between(start, corner, t), between(corner, end, t), t)
  })
}

function roundedRoute(): Point[] {
  const route = ROUTE.map(([x, y]) => ({ x, y }))
  return route.flatMap((corner, index) => {
    const before = route[index - 1]
    const after = route[index + 1]
    return before && after ? bend(before, corner, after) : [corner]
  })
}

function resample(path: readonly Point[], count: number): Point[] {
  const total = path.reduce((sum, point, index) => sum + distance(path[index - 1] ?? point, point), 0)
  const step = total / (count - 1)
  const points: Point[] = []
  let travelled = 0
  path.forEach((point, index) => {
    const from = path[index - 1] ?? point
    const length = distance(from, point)
    while (points.length < count && points.length * step <= travelled + length + 1e-6) {
      points.push(between(from, point, length > 0 ? clamp01((points.length * step - travelled) / length) : 0))
    }
    travelled += length
  })
  return points
}

function drawPage(): Point[] {
  const path = roundedRoute()
  const lead = Math.round(POINT_COUNT * LEAD_SHARE)
  return [...resample(path.slice(0, 2), lead), ...resample(path.slice(1), POINT_COUNT - lead)]
}

function tangleAt(index: number): Point {
  const a = (index / POINT_COUNT) * 150
  return {
    x: Math.sin(a * 1.31 + 0.4) * 78 + Math.sin(a * 0.47 + 2) * 52 + Math.sin(a * 3.1) * 17,
    y: Math.cos(a * 1.07) * 74 + Math.sin(a * 0.61 + 1) * 50 + Math.cos(a * 2.7) * 16,
  }
}

const strand = drawPage().map((page, index) => ({ page, tangle: tangleAt(index) }))

export const RUST_START = strand.findIndex(
  ({ page }, index) => index > POINT_COUNT * 0.7 && page.x > 1050 && page.y >= 493,
)

function tangleOf({ x, near, loose }: ThreadPose): number {
  const resting = lerp(REST_TANGLE, NO_TANGLE, loose)
  const followed = lerp(FULL_TANGLE, NO_TANGLE, smoothstep((x - 420) / 860))
  return lerp(resting, followed, near)
}

function shyAway(point: Point, { x, y, near }: ThreadPose): Point {
  if (near === 0) return point
  const dx = point.x - x
  const dy = point.y - y
  const gap = Math.hypot(dx, dy) + 0.01
  const push = (Math.exp((-gap * gap) / (2 * 46 * 46)) * 20 * near) / gap
  return { x: point.x + dx * push, y: point.y + dy * push }
}

export function threadPoints(pose: ThreadPose, count = POINT_COUNT): Point[] {
  const tangle = tangleOf(pose)
  const swell = smoothstep((tangle - REST_TANGLE) / 0.6)
  const centre = lerp(872, 1085, swell)
  const radius = lerp(0.68, 1.75, swell)
  return strand.slice(0, count).map(({ page, tangle: knot }, index) => {
    const order = smoothstep((index / POINT_COUNT - tangle) / 0.14 + 0.5)
    const loop = { x: centre + knot.x * radius, y: 425 + knot.y * radius }
    return shyAway(between(loop, page, order), pose)
  })
}

export function boardBeside(width: number, height: number, canvasLeft: number): Board {
  const scale = Math.min(1, (width / 2 - EDGE) / HALF_WIDTH)
  return { scale, x: width / 2 - canvasLeft - BOARD_CENTRE.x * scale, y: height / 2 - BOARD_CENTRE.y * scale }
}

export function boardInside(width: number, height: number): Board {
  const scale = Math.max(0, Math.min(1, width / PAGE_WIDTH, height / PAGE_HEIGHT))
  return { scale, x: width / 2 - PAGE_CENTRE.x * scale, y: height / 2 - PAGE_CENTRE.y * scale }
}
