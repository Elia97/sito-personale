import type { View } from './hero-canvas'
import { clamp01, REST_POSE, type ThreadPose } from './hero-thread'
import { hasFinePointer, isDesktopViewport } from './media-queries'
import type { Point } from './spring'

const EASE_PER_FRAME = 0.085
const FRAME_MS = 1000 / 60
const LOOSE_AT = 0.5

export function easePose(current: ThreadPose, target: ThreadPose, elapsedMs: number): ThreadPose {
  const amount = 1 - (1 - EASE_PER_FRAME) ** (elapsedMs / FRAME_MS)
  const ease = (from: number, to: number): number => from + (to - from) * amount
  return {
    x: ease(current.x, target.x),
    y: ease(current.y, target.y),
    near: ease(current.near, target.near),
    loose: ease(current.loose, target.loose),
  }
}

export function isPoseSettled(current: ThreadPose, target: ThreadPose): boolean {
  const shift = Math.max(Math.abs(target.x - current.x), Math.abs(target.y - current.y))
  const blend = Math.max(Math.abs(target.near - current.near), Math.abs(target.loose - current.loose))
  return shift < 0.2 && blend < 0.0006
}

export function aimOf(hero: HTMLElement, signal: AbortSignal, request: () => void): (view: View) => ThreadPose {
  let pointer: Point | null = null
  let rect: DOMRect | null = null

  const onMove = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return
    pointer = { x: event.clientX, y: event.clientY }
    request()
  }
  const onLeave = (): void => {
    pointer = null
    request()
  }
  const invalidate = (): void => {
    rect = null
    request()
  }
  document.addEventListener('pointermove', onMove, { passive: true, signal })
  document.documentElement.addEventListener('pointerleave', onLeave, { signal })
  document.addEventListener('scroll', invalidate, { capture: true, passive: true, signal })
  window.addEventListener('resize', invalidate, { signal })

  return ({ board, offset }) => {
    rect ??= hero.getBoundingClientRect()
    if (!(hasFinePointer() && isDesktopViewport())) {
      return { ...REST_POSE, loose: clamp01(-rect.top / (rect.height * LOOSE_AT)) }
    }
    if (!pointer || pointer.y < rect.top || pointer.y > rect.bottom) return REST_POSE
    return {
      x: (pointer.x - rect.left - offset.x) / board.scale,
      y: (pointer.y - rect.top - offset.y) / board.scale,
      near: 1,
      loose: 0,
    }
  }
}
