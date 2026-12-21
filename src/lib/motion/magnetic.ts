import { createMotionBinding } from './binding'
import { gatedEffect } from './gated-effect'
import { hasFinePointer, prefersReducedMotion } from './media-queries'
import { isAtRest, type Point, type Spring, type SpringState, springStep } from './spring'

interface Box {
  left: number
  top: number
  width: number
  height: number
}

interface Pull {
  radius: number
  max: number
}

interface Magnet {
  element: HTMLElement
  label: HTMLElement | null
  pull: Pull
  box: Box
  state: SpringState
}

const DEFAULT_PULL: Pull = { radius: 64, max: 8 }
const STRONG_PULL: Pull = { radius: 80, max: 16 }
const LABEL_LEAD = 0.5

// Smorzamento critico (2·√400): arriva all'80% del bersaglio in circa 150 ms, senza oscillare.
export const FOLLOW_SPRING: Spring = { stiffness: 400, damping: 40 }
// Smorzamento ζ ≈ 0,35: il rimbalzo si esaurisce a vista in circa 0,6 s.
export const RELEASE_SPRING: Spring = { stiffness: 400, damping: 14 }

const MAX_FRAME_S = 1 / 30
const ORIGIN: Point = { x: 0, y: 0 }

function edgeDistance(pointer: Point, rect: Box): number {
  const dx = Math.max(rect.left - pointer.x, 0, pointer.x - rect.left - rect.width)
  const dy = Math.max(rect.top - pointer.y, 0, pointer.y - rect.top - rect.height)
  return Math.hypot(dx, dy)
}

export function magneticOffset(pointer: Point, rect: Box, radius: number, max: number): Point {
  if (edgeDistance(pointer, rect) > radius) return { ...ORIGIN }
  const x = ((pointer.x - rect.left - rect.width / 2) / (rect.width / 2 + radius)) * max
  const y = ((pointer.y - rect.top - rect.height / 2) / (rect.height / 2 + radius)) * max
  const scale = Math.min(1, max / Math.hypot(x, y))
  return { x: x * scale, y: y * scale }
}

const px = (value: number): string => `${value.toFixed(2)}px`

function paint({ element, label, state }: Magnet): void {
  const still = state.x === 0 && state.y === 0
  element.style.translate = still ? '' : `${px(state.x)} ${px(state.y)}`
  if (label) label.style.translate = still ? '' : `${px(state.x * LABEL_LEAD)} ${px(state.y * LABEL_LEAD)}`
}

function measure(magnet: Magnet): void {
  const { left, top, width, height } = magnet.element.getBoundingClientRect()
  magnet.box = { left: left - magnet.state.x, top: top - magnet.state.y, width, height }
}

function moveMagnet(magnet: Magnet, pointer: Point | null, dt: number): boolean {
  const { radius, max } = magnet.pull
  const engaged = pointer !== null && edgeDistance(pointer, magnet.box) <= radius
  const target = engaged ? magneticOffset(pointer, magnet.box, radius, max) : ORIGIN
  if (isAtRest(magnet.state, target)) return false
  const next = springStep(magnet.state, target, engaged ? FOLLOW_SPRING : RELEASE_SPRING, dt)
  const resting = isAtRest(next, target)
  magnet.state = resting ? { ...target, vx: 0, vy: 0 } : next
  paint(magnet)
  return !resting
}

function toMagnet(element: HTMLElement): Magnet {
  return {
    element,
    label: element.querySelector<HTMLElement>('[data-magnetic-label]'),
    pull: element.dataset.magnetic === 'strong' ? STRONG_PULL : DEFAULT_PULL,
    box: { left: 0, top: 0, width: 0, height: 0 },
    state: { x: 0, y: 0, vx: 0, vy: 0 },
  }
}

function startMagnets(): () => void {
  const magnets = [...document.querySelectorAll<HTMLElement>('[data-magnetic]')].map(toMagnet)
  const abort = new AbortController()
  const { signal } = abort
  let pointer: Point | null = null
  let stale = true
  let frame = 0
  let last = 0

  const tick = (now: number): void => {
    frame = 0
    const dt = Math.min((now - last) / 1000, MAX_FRAME_S)
    last = now
    if (stale && pointer) {
      for (const magnet of magnets) measure(magnet)
      stale = false
    }
    let moving = false
    for (const magnet of magnets) moving = moveMagnet(magnet, pointer, dt) || moving
    if (moving) request()
  }
  const request = (): void => {
    if (frame === 0) frame = requestAnimationFrame(tick)
  }
  const invalidate = (): void => {
    stale = true
    request()
  }
  const follow = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return
    if (!pointer) stale = true
    pointer = { x: event.clientX, y: event.clientY }
    request()
  }
  const release = (): void => {
    pointer = null
    request()
  }

  document.addEventListener('pointermove', follow, { passive: true, signal })
  document.documentElement.addEventListener('pointerleave', release, { signal })
  document.addEventListener('scroll', invalidate, { capture: true, passive: true, signal })
  window.addEventListener('resize', invalidate, { signal })

  return () => {
    abort.abort()
    cancelAnimationFrame(frame)
    for (const magnet of magnets) {
      magnet.state = { x: 0, y: 0, vx: 0, vy: 0 }
      paint(magnet)
    }
  }
}

const magnetic = gatedEffect(() => !prefersReducedMotion() && hasFinePointer(), startMagnets)

export const bindMagnetic = createMotionBinding(magnetic.setup, magnetic.cleanup)
