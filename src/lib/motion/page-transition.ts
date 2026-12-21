import type { TransitionBeforePreparationEvent, TransitionBeforeSwapEvent } from 'astro:transitions/client'

import { prefersReducedMotion } from './media-queries'
import styles from '@/styles/page-transition.css?inline'

type PageTransitionMode = 'curtain' | 'case'

const MODE = 'data-page-transition'
const CASE_FIGURE = 'case-figure'

let pending: PageTransitionMode | null = null
let current = 0

function inViewport(element: Element): boolean {
  const { top, bottom } = element.getBoundingClientRect()
  return bottom > 0 && top < window.innerHeight
}

export function caseSourceFigure(source: Element | undefined): HTMLElement | null {
  if (!source?.closest('[data-case-link]')) return null
  const figure = source.closest('[data-work-open]')?.querySelector<HTMLElement>('[data-case-source]')
  return figure && inViewport(figure) ? figure : null
}

export function onBeforePreparation(event: Event): void {
  if (prefersReducedMotion()) {
    pending = null
    return
  }
  for (const named of document.querySelectorAll<HTMLElement>('[data-case-source]')) {
    named.style.removeProperty('view-transition-name')
  }
  const figure = caseSourceFigure((event as TransitionBeforePreparationEvent).sourceElement)
  figure?.style.setProperty('view-transition-name', CASE_FIGURE)
  pending = figure ? 'case' : 'curtain'
}

export function onBeforeSwap(event: Event): void {
  if (!pending) return
  const { newDocument, viewTransition } = event as TransitionBeforeSwapEvent
  newDocument.documentElement.setAttribute(MODE, pending)
  pending = null
  const id = ++current
  const clear = (): void => {
    if (id === current) document.documentElement.removeAttribute(MODE)
  }
  viewTransition.finished.then(clear, clear)
}

let bound = false

export function bindPageTransition(): void {
  if (bound || typeof document.startViewTransition !== 'function') return
  bound = true
  const sheet = new CSSStyleSheet()
  sheet.replaceSync(styles)
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
  document.addEventListener('astro:before-preparation', onBeforePreparation)
  document.addEventListener('astro:before-swap', onBeforeSwap)
}
