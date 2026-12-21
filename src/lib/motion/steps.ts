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
  status: HTMLElement | null
  viewport: HTMLElement | null
}

function partsOf(root: HTMLElement): StepsParts {
  return {
    tabs: [...root.querySelectorAll<HTMLElement>('[data-steps-tab]')],
    panels: [...root.querySelectorAll<HTMLElement>('[data-steps-panel]')],
    next: root.querySelector<HTMLElement>('[data-steps-next]'),
    status: root.querySelector<HTMLElement>('[data-steps-status]'),
    viewport: root.querySelector<HTMLElement>('[data-steps-viewport]'),
  }
}

function render({ tabs, panels, next, status }: StepsParts, index: number): void {
  for (const [position, tab] of tabs.entries()) {
    const selected = position === index
    tab.setAttribute('aria-selected', String(selected))
    tab.tabIndex = selected ? 0 : -1
    tab.toggleAttribute('data-active', selected)
  }
  for (const [position, panel] of panels.entries()) panel.toggleAttribute('data-active', position === index)
  const template = status?.dataset.template
  if (status && template) {
    status.textContent = template.replace('{current}', String(index + 1)).replace('{total}', String(tabs.length))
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
