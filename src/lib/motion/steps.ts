import { createMotionBinding } from './binding'
import { isDesktopViewport } from './media-queries'

type StepDirection = 'next' | 'prev' | 'first' | 'last'

const SWIPE_THRESHOLD_PX = 40

const KEY_DIRECTIONS: Readonly<Record<string, StepDirection>> = {
  ArrowRight: 'next',
  ArrowLeft: 'prev',
  Home: 'first',
  End: 'last',
}

export function scrollStepIndex(progress: number, total: number): number {
  if (total <= 0 || !Number.isFinite(progress)) return 0
  return Math.min(Math.max(Math.floor(progress * total), 0), total - 1)
}

export function nextStepIndex(current: number, total: number, direction: StepDirection, wrap: boolean): number {
  if (total <= 0) return 0
  if (direction === 'first') return 0
  if (direction === 'last') return total - 1
  const target = current + (direction === 'next' ? 1 : -1)
  if (wrap) return (target + total) % total
  return Math.min(Math.max(target, 0), total - 1)
}

interface StepsParts {
  tabs: HTMLElement[]
  panels: HTMLElement[]
  next: HTMLElement | null
  statuses: HTMLElement[]
  viewport: HTMLElement | null
}

function partsOf(root: HTMLElement): StepsParts {
  return {
    tabs: [...root.querySelectorAll<HTMLElement>('[data-steps-tab]')],
    panels: [...root.querySelectorAll<HTMLElement>('[data-steps-panel]')],
    next: root.querySelector<HTMLElement>('[data-steps-next]'),
    statuses: [...root.querySelectorAll<HTMLElement>('[data-steps-status]')],
    viewport: root.querySelector<HTMLElement>('[data-steps-viewport]'),
  }
}

function render({ tabs, panels, next, statuses }: StepsParts, index: number): void {
  for (const [position, tab] of tabs.entries()) {
    const selected = position === index
    tab.setAttribute('aria-selected', String(selected))
    tab.tabIndex = selected ? 0 : -1
    tab.toggleAttribute('data-active', selected)
  }
  for (const [position, panel] of panels.entries()) panel.toggleAttribute('data-active', position === index)
  for (const status of statuses) {
    const { template: other, templateNow, now } = status.dataset
    const template = templateNow !== undefined && Number(now) === index ? templateNow : other
    if (template) {
      status.textContent = template.replace('{current}', String(index + 1)).replace('{total}', String(tabs.length))
    }
  }
  next?.toggleAttribute('hidden', index === tabs.length - 1)
}

function listenForSwipe(viewport: HTMLElement, onSwipe: (direction: StepDirection) => void, signal: AbortSignal): void {
  let start: { x: number; y: number } | null = null
  viewport.style.touchAction = 'pan-y'
  viewport.addEventListener(
    'pointerdown',
    (event) => {
      start = event.isPrimary && event.pointerType !== 'mouse' ? { x: event.clientX, y: event.clientY } : null
    },
    { signal },
  )
  viewport.addEventListener(
    'pointerup',
    (event) => {
      if (!start) return
      const dx = event.clientX - start.x
      const dy = event.clientY - start.y
      start = null
      if (isDesktopViewport() || Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) <= Math.abs(dy)) return
      onSwipe(dx < 0 ? 'next' : 'prev')
    },
    { signal },
  )
  viewport.addEventListener(
    'pointercancel',
    () => {
      start = null
    },
    { signal },
  )
  signal.addEventListener('abort', () => viewport.style.removeProperty('touch-action'))
}

function pinProgress(track: HTMLElement, pin: HTMLElement): number | null {
  const pinStyle = getComputedStyle(pin)
  if (pinStyle.position !== 'sticky') return null
  const rect = track.getBoundingClientRect()
  const distance = rect.height - pin.offsetHeight
  if (distance <= 0) return null
  return (Number.parseFloat(pinStyle.top) - rect.top) / distance
}

function listenForScroll(
  root: HTMLElement,
  onIndex: (index: number) => void,
  total: number,
  signal: AbortSignal,
): void {
  const track = root.closest<HTMLElement>('[data-steps-track]')
  const pin = track?.querySelector<HTMLElement>('[data-steps-pin]')
  if (!track || !pin) return
  let frame = 0
  const update = (): void => {
    frame = 0
    const progress = pinProgress(track, pin)
    if (progress !== null) onIndex(scrollStepIndex(progress, total))
  }
  const schedule = (): void => {
    frame ||= requestAnimationFrame(update)
  }
  window.addEventListener('scroll', schedule, { passive: true, signal })
  window.addEventListener('resize', schedule, { passive: true, signal })
  signal.addEventListener('abort', () => cancelAnimationFrame(frame))
  update()
}

function followSteps(root: HTMLElement, signal: AbortSignal): void {
  const parts = partsOf(root)
  const { tabs, next, viewport } = parts
  if (tabs.length === 0 || root.dataset.stepsReady !== undefined) return
  root.dataset.stepsReady = ''
  signal.addEventListener('abort', () => delete root.dataset.stepsReady)

  let current = Math.max(
    0,
    tabs.findIndex((tab) => tab.getAttribute('aria-selected') === 'true'),
  )
  const focusTab = (index: number): void => (tabs[index] as HTMLElement).focus()
  const select = (index: number): void => {
    const nextHadFocus = next !== null && next === document.activeElement
    current = index
    render(parts, index)
    if (nextHadFocus && next.hidden) focusTab(index)
  }
  const go = (direction: StepDirection, wrap: boolean): number => {
    const index = nextStepIndex(current, tabs.length, direction, wrap)
    select(index)
    return index
  }

  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => select(index), { signal })
    tab.addEventListener(
      'keydown',
      (event) => {
        const direction = KEY_DIRECTIONS[event.key]
        if (!direction) return
        event.preventDefault()
        focusTab(go(direction, true))
      },
      { signal },
    )
  }
  next?.addEventListener('click', () => go('next', false), { signal })
  if (viewport) listenForSwipe(viewport, (direction) => go(direction, false), signal)
  render(parts, current)
  if (root.dataset.stepsScroll !== undefined) {
    listenForScroll(
      root,
      (index) => {
        if (index !== current) select(index)
      },
      tabs.length,
      signal,
    )
  }
}

let controller: AbortController | null = null

function setupSteps(): void {
  controller ??= new AbortController()
  for (const root of document.querySelectorAll<HTMLElement>('[data-steps]')) followSteps(root, controller.signal)
}

function cleanupSteps(): void {
  controller?.abort()
  controller = null
}

export const bindSteps = createMotionBinding(setupSteps, cleanupSteps)
