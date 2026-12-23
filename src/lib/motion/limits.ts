import type { LimitSide } from '@/lib/schemas/wordpress/limits'

import { createMotionBinding } from './binding'
import { isWideViewport, prefersReducedMotion } from './media-queries'

const DRAW_MS = 750
const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'
const NEAR_THE_BOTTOM_PX = 22
const RAIL_GAP_PX = 10

interface Point {
  x: number
  y: number
}

interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

interface Thread {
  path: string
  end: Point
}

const middle = (box: Box): number => (box.top + box.bottom) / 2

export function threadAcross(request: Box, word: Box): Thread {
  const start = { x: request.right + 18, y: middle(request) }
  const end = { x: word.left - 24, y: middle(word) + 8 }
  const x = (start.x + end.x) / 2
  const sag = end.y > start.y ? -44 : 44
  return {
    path: `M${start.x} ${start.y} C${x - 20} ${start.y} ${x - 40} ${start.y + sag} ${x} ${(start.y + end.y) / 2} S${end.x - 70} ${end.y} ${end.x} ${end.y}`,
    end,
  }
}

export function threadUpTheEdge(request: Box, word: Box, side: LimitSide, width: number): Thread {
  const start = { x: request.right + 10, y: middle(request) }
  const end = { x: side === 'tu' ? word.right + 14 : word.left - 16, y: word.bottom - NEAR_THE_BOTTOM_PX }
  const rail = width + RAIL_GAP_PX
  const turn = word.bottom + 4
  const approach = side === 'tu' ? `${end.x + 60} ${turn + 2}` : `${end.x} ${turn + 10}`
  return {
    path: `M${start.x} ${start.y} C${rail} ${start.y} ${rail} ${start.y} ${rail} ${start.y - 40} L${rail} ${turn + 30} C${rail} ${turn} ${approach} ${end.x} ${end.y}`,
    end,
  }
}

function boxWithin(rect: Box, origin: Box): Box {
  return {
    left: rect.left - origin.left,
    right: rect.right - origin.left,
    top: rect.top - origin.top,
    bottom: rect.bottom - origin.top,
  }
}

const requestsOf = (root: HTMLElement): HTMLButtonElement[] => [
  ...root.querySelectorAll<HTMLButtonElement>('[data-limit]'),
]
const chosenRequest = (root: HTMLElement): HTMLButtonElement | null =>
  root.querySelector<HTMLButtonElement>('[data-limit][aria-pressed="true"]')

function layThread(root: HTMLElement): void {
  const chosen = chosenRequest(root)
  if (!chosen) return
  const side = chosen.dataset.limit as LimitSide
  const svg = root.querySelector('[data-limits-thread]') as SVGElement
  const word = root.querySelector(`[data-limits-side="${side}"] [data-limits-word]`) as HTMLElement
  const canvas = svg.getBoundingClientRect()
  const from = boxWithin(chosen.getBoundingClientRect(), canvas)
  const to = boxWithin(word.getBoundingClientRect(), canvas)
  const { path, end } = isWideViewport() ? threadAcross(from, to) : threadUpTheEdge(from, to, side, canvas.width)
  svg.querySelector('path')?.setAttribute('d', path)
  svg.querySelector('circle')?.setAttribute('cx', String(end.x))
  svg.querySelector('circle')?.setAttribute('cy', String(end.y))
}

function drawThread(root: HTMLElement): void {
  layThread(root)
  if (prefersReducedMotion()) return
  root
    .querySelector('[data-limits-thread] path')
    ?.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: DRAW_MS, easing: EASING })
  root
    .querySelector('[data-limits-thread] circle')
    ?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: DRAW_MS - 330, fill: 'backwards' })
}

function choose(root: HTMLElement, chosen: HTMLButtonElement | null): void {
  for (const [index, request] of requestsOf(root).entries()) {
    request.setAttribute('aria-pressed', String(request === chosen))
    root.querySelector(`[data-limits-answer="${index}"]`)?.toggleAttribute('data-now', request === chosen)
  }
  for (const side of root.querySelectorAll<HTMLElement>('[data-limits-side]'))
    side.toggleAttribute('data-now', side.dataset.limitsSide === chosen?.dataset.limit)
  root.toggleAttribute('data-has-choice', chosen !== null)
  if (chosen) drawThread(root)
}

let controller: AbortController | null = null

function setupLimits(): void {
  if (controller) return
  const root = document.querySelector<HTMLElement>('[data-limits]')
  if (!root) return
  controller = new AbortController()
  const { signal } = controller
  // Delegato alla sezione: nel canvas @elia97/pannello rifà le richieste quando ne aggiunge o ne toglie una.
  root.addEventListener(
    'click',
    (event) => {
      const request = (event.target as Element).closest<HTMLButtonElement>('[data-limit]')
      if (request) choose(root, request.getAttribute('aria-pressed') === 'true' ? null : request)
    },
    { signal },
  )
  window.addEventListener('resize', () => layThread(root), { signal })
}

function cleanupLimits(): void {
  controller?.abort()
  controller = null
}

export const bindLimits = createMotionBinding(setupLimits, cleanupLimits)
