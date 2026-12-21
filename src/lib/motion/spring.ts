export interface Point {
  x: number
  y: number
}

export interface Spring {
  stiffness: number
  damping: number
}

export interface SpringState extends Point {
  vx: number
  vy: number
}

const STEP_S = 1 / 120
const REST_PX = 0.05

export function springStep(state: SpringState, target: Point, spring: Spring, dt: number): SpringState {
  const steps = Math.max(1, Math.ceil(dt / STEP_S))
  const h = dt / steps
  let { x, y, vx, vy } = state
  for (let step = 0; step < steps; step += 1) {
    vx += (spring.stiffness * (target.x - x) - spring.damping * vx) * h
    vy += (spring.stiffness * (target.y - y) - spring.damping * vy) * h
    x += vx * h
    y += vy * h
  }
  return { x, y, vx, vy }
}

export function isAtRest(state: SpringState, target: Point): boolean {
  const drift = Math.max(Math.abs(target.x - state.x), Math.abs(target.y - state.y))
  return Math.max(drift, Math.abs(state.vx), Math.abs(state.vy)) < REST_PX
}
