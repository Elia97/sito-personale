import { createMotionBinding } from './binding'
import { clamp01, frameEase, smoothstep } from './easing'
import { hasFinePointer, isDesktopViewport, prefersReducedMotion } from './media-queries'
import { pinProgress } from './pin-progress'

interface StagePose {
  progress: number
  x: number
  y: number
}

type Side = 'front' | 'back'

const SIDE_PROGRESS: Readonly<Record<Side, number>> = { front: 0, back: 1 }
// Il lato dietro sta oltre l’ultima garanzia di src/styles/terms-back.css, intera a --p 0,81.
const SCROLL_STOP: Readonly<Record<Side, number>> = { front: 0, back: 0.88 }
const FRONT_ANGLE = -13
const TURN_ANGLE = 204
const TILT_ANGLE = 5
const SCROLL_EASE = 0.16
const BUTTON_EASE = 0.04
const POINTER_EASE = 0.08
const SETTLED = 0.0005
const MAX_FRAME_MS = 34
// Sta sotto il py-4 attorno a [data-terms-set] in terms.astro: con meno spazio i testi non ci stanno.
const MIN_MARGIN_PX = 12

const turnAt = (progress: number): number => smoothstep((progress - 0.16) / 0.42)

export const sideAt = (progress: number): Side => (turnAt(progress) > 0.5 ? 'back' : 'front')

/** I nomi sono le proprietà `--*` che leggono terms.css e terms-back.css in src/styles/. */
export function stageVars({ progress, x, y }: StagePose): Record<string, number> {
  const turn = turnAt(progress)
  const angle = FRONT_ANGLE + turn * TURN_ANGLE
  const facing = Math.abs(Math.cos(((angle + x * TILT_ANGLE) * Math.PI) / 180))
  return {
    p: progress,
    a: angle,
    b: smoothstep((turn - 0.35) / 0.3),
    x,
    y,
    foot: 0.25 + 0.8 * facing,
    dim: (1 - facing) * 0.55,
  }
}

interface StageParts {
  root: HTMLElement
  pin: HTMLElement
  set: HTMLElement
  buttons: HTMLButtonElement[]
}

function partsOf(root: HTMLElement | null): StageParts | null {
  const pin = root?.querySelector<HTMLElement>('[data-terms-pin]')
  const set = root?.querySelector<HTMLElement>('[data-terms-set]')
  if (!root || !pin || !set) return null
  return { root, pin, set, buttons: [...root.querySelectorAll<HTMLButtonElement>('[data-terms-side]')] }
}

function unpinWhenCramped({ root, set }: StageParts): void {
  root.removeAttribute('data-unpinned')
  root.toggleAttribute('data-unpinned', set.offsetTop < MIN_MARGIN_PX)
}

function paint({ pin, buttons }: StageParts, pose: StagePose): void {
  for (const [name, value] of Object.entries(stageVars(pose))) pin.style.setProperty(`--${name}`, value.toFixed(4))
  const side = sideAt(pose.progress)
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.termsSide === side))
}

const isClose = (from: StagePose, to: StagePose): boolean =>
  Math.max(Math.abs(to.progress - from.progress), Math.abs(to.x - from.x), Math.abs(to.y - from.y)) < SETTLED

function easeTo(from: StagePose, to: StagePose, turnEase: number, elapsedMs: number): StagePose {
  const turn = frameEase(turnEase, elapsedMs)
  const tilt = frameEase(POINTER_EASE, elapsedMs)
  return {
    progress: from.progress + (to.progress - from.progress) * turn,
    x: from.x + (to.x - from.x) * tilt,
    y: from.y + (to.y - from.y) * tilt,
  }
}

function onPointer(pin: HTMLElement, aim: (x: number, y: number) => void, signal: AbortSignal): void {
  pin.addEventListener(
    'pointermove',
    ({ pointerType, clientX, clientY }) => {
      if (prefersReducedMotion() || pointerType === 'touch' || !hasFinePointer() || !isDesktopViewport()) return
      aim((clientX / window.innerWidth) * 2 - 1, (clientY / window.innerHeight) * 2 - 1)
    },
    { signal },
  )
  pin.addEventListener('pointerleave', () => aim(0, 0), { signal })
}

function runStage(parts: StageParts, signal: AbortSignal): void {
  const { root, pin, buttons } = parts
  let target: StagePose = { progress: 0, x: 0, y: 0 }
  let current = target
  let pinned = false
  let frame = 0
  let last = 0

  const aim = (change: Partial<StagePose>): void => {
    target = { ...target, ...change }
    if (!isClose(current, target)) frame ||= requestAnimationFrame(tick)
  }

  function tick(now: number): void {
    frame = 0
    const next = easeTo(current, target, pinned ? SCROLL_EASE : BUTTON_EASE, Math.min(now - last, MAX_FRAME_MS))
    last = now
    current = prefersReducedMotion() || isClose(next, target) ? target : next
    paint(parts, current)
    if (current !== target) frame = requestAnimationFrame(tick)
  }

  const follow = (): void => {
    const progress = pinProgress(root, pin)
    pinned = progress !== null
    aim({ progress: progress === null ? SIDE_PROGRESS[sideAt(target.progress)] : clamp01(progress) })
  }
  const measure = (): void => {
    unpinWhenCramped(parts)
    follow()
  }
  const show = (side: Side): void => {
    if (!pinned) {
      aim({ progress: SIDE_PROGRESS[side] })
      return
    }
    const distance = root.offsetHeight - pin.offsetHeight
    const start = window.scrollY + root.getBoundingClientRect().top - Number.parseFloat(getComputedStyle(pin).top)
    window.scrollTo({ top: start + distance * SCROLL_STOP[side], behavior: 'smooth' })
  }

  window.addEventListener('scroll', follow, { passive: true, signal })
  window.addEventListener('resize', measure, { signal })
  window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', measure, { signal })
  onPointer(pin, (x, y) => aim({ x, y }), signal)
  for (const button of buttons) {
    button.addEventListener('click', () => show(button.dataset.termsSide as Side), { signal })
  }
  signal.addEventListener('abort', () => cancelAnimationFrame(frame))

  measure()
  current = target
  paint(parts, current)
}

let controller: AbortController | null = null

function setupTermsStage(): void {
  if (controller) return
  const parts = partsOf(document.querySelector<HTMLElement>('[data-terms]'))
  if (!parts) return
  controller = new AbortController()
  runStage(parts, controller.signal)
}

function cleanupTermsStage(): void {
  controller?.abort()
  controller = null
}

export const bindTermsStage = createMotionBinding(setupTermsStage, cleanupTermsStage)
