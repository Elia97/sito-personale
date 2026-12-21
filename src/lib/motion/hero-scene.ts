import { createMotionBinding } from './binding'
import { smoothstep } from './easing'
import { gatedEffect } from './gated-effect'
import { aimOf, easePose, isPoseSettled } from './hero-aim'
import { createPainter } from './hero-canvas'
import { REST_POSE } from './hero-thread'
import { prefersReducedMotion } from './media-queries'

const DRAW_MS = 2600
const MAX_FRAME_MS = 34

// page-transition.ts tiene `data-page-transition` sul documento finché la view transition non è finita.
const isCurtainDown = (): boolean => document.documentElement.hasAttribute('data-page-transition')

interface Changes {
  resized: () => void
  recoloured: () => void
  seen: (inSight: boolean) => void
}

function watch(hero: HTMLElement, canvas: HTMLCanvasElement, { resized, recoloured, seen }: Changes): () => void {
  const size = new ResizeObserver(resized)
  size.observe(canvas)
  const theme = new MutationObserver(recoloured)
  theme.observe(document.documentElement, { attributeFilter: ['class'] })
  const sight = new IntersectionObserver((entries) => {
    for (const entry of entries) seen(entry.isIntersecting)
  })
  sight.observe(hero)
  return () => {
    for (const observer of [size, theme, sight]) observer.disconnect()
  }
}

function runScene(hero: HTMLElement, canvas: HTMLCanvasElement, still: boolean): () => void {
  const context = canvas.getContext('2d')
  if (!context) return () => {}
  const abort = new AbortController()
  const painter = createPainter(hero, canvas, context)
  let current = REST_POSE
  let drawn = still ? 1 : 0
  let started: number | null = null
  let last = 0
  let visible = true
  let frame = 0

  const request = (): void => {
    if (frame === 0 && visible) frame = requestAnimationFrame(tick)
  }
  const pause = (): void => {
    cancelAnimationFrame(frame)
    frame = 0
  }
  const thenDraw = (change: () => void) => (): void => {
    change()
    request()
  }
  const aim = still ? () => REST_POSE : aimOf(hero, abort.signal, request)

  function tick(now: number): void {
    frame = 0
    if (isCurtainDown()) {
      request()
      return
    }
    const stale = painter.isStale()
    const target = aim(painter.viewNow())
    if (drawn === 1 && !stale && isPoseSettled(current, target)) return
    started ??= now
    const next = easePose(current, target, Math.min(now - last, MAX_FRAME_MS))
    last = now
    current = isPoseSettled(next, target) ? target : next
    drawn = still ? 1 : smoothstep((now - started) / DRAW_MS)
    painter.paint(current, drawn)
    if (drawn < 1 || current !== target) request()
  }

  const stopWatching = watch(hero, canvas, {
    resized: thenDraw(painter.resized),
    recoloured: thenDraw(painter.recoloured),
    seen: (inSight) => {
      visible = inSight
      if (visible) request()
      else pause()
    },
  })
  request()

  return () => {
    abort.abort()
    stopWatching()
    pause()
  }
}

function startScene(still: boolean): () => void {
  const hero = document.querySelector<HTMLElement>('[data-hero]')
  const canvas = hero?.querySelector<HTMLCanvasElement>('[data-hero-thread]')
  return hero && canvas ? runScene(hero, canvas, still) : () => {}
}

const moving = gatedEffect(
  () => !prefersReducedMotion(),
  () => startScene(false),
)
const resting = gatedEffect(prefersReducedMotion, () => startScene(true))

let headerWatch: AbortController | null = null

function clearHeaderAtTop(): void {
  if (headerWatch) return
  const header = document.querySelector('[data-hero]') && document.querySelector('[data-header-tone]')
  if (!header) return
  headerWatch = new AbortController()
  const sync = (): void => {
    header.toggleAttribute('data-clear', window.scrollY < 1)
  }
  document.addEventListener('scroll', sync, { passive: true, signal: headerWatch.signal })
  sync()
}

export const bindHeroScene = createMotionBinding(
  () => {
    clearHeaderAtTop()
    moving.setup()
    resting.setup()
  },
  () => {
    headerWatch?.abort()
    headerWatch = null
    moving.cleanup()
    resting.cleanup()
  },
)
