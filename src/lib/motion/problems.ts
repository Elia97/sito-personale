import type { ProblemDrawing } from '@/lib/schemas/companies/problems'

import { createMotionBinding } from './binding'
import { hasFinePointer, isWideViewport, prefersReducedMotion } from './media-queries'
import { type PieceLayout, piecesOf } from './problem-pieces'

// L'altezza dell'intestazione appiccicata da 768px in su: `md:h-24` in src/components/layout/header.astro.
const HEADER_PX = 96

const phrasesOf = (root: HTMLElement): HTMLButtonElement[] => [
  ...root.querySelectorAll<HTMLButtonElement>('[data-problem]'),
]
const chosenPhrase = (root: HTMLElement): HTMLButtonElement | null =>
  root.querySelector<HTMLButtonElement>('[data-problem][aria-pressed="true"]')

function arrange(root: HTMLElement, layout: PieceLayout): void {
  const pieces = root.querySelectorAll<HTMLElement>('[data-problems-piece]')
  for (const [index, pose] of piecesOf(layout).entries()) {
    for (const [name, value] of Object.entries(pose)) pieces[index]?.style.setProperty(name, value)
  }
}

function choose(root: HTMLElement, chosen: HTMLButtonElement | null): void {
  const phrases = phrasesOf(root)
  const answers = root.querySelectorAll<HTMLElement>('[data-problems-answer]')
  for (const [index, phrase] of phrases.entries()) {
    phrase.setAttribute('aria-pressed', String(phrase === chosen))
    phrase.closest('li')?.toggleAttribute('data-now', phrase === chosen)
    answers[index]?.toggleAttribute('data-now', phrase === chosen)
  }
  root.toggleAttribute('data-has-choice', chosen !== null)
  arrange(root, (chosen?.dataset.problem as ProblemDrawing | undefined) ?? 'mucchio')
}

async function keepInView(root: HTMLElement, chosen: HTMLButtonElement): Promise<void> {
  const list = chosen.closest<HTMLElement>('ul')
  if (!list || isWideViewport()) return
  await Promise.allSettled(list.getAnimations({ subtree: true }).map((animation) => animation.finished))
  if (chosenPhrase(root) !== chosen) return
  const answer = root.querySelector('[data-problems-answer][data-now]') as HTMLElement
  const isInView =
    list.getBoundingClientRect().top >= HEADER_PX && answer.getBoundingClientRect().bottom <= window.innerHeight
  if (!isInView) list.scrollIntoView({ behavior: prefersReducedMotion() ? 'instant' : 'smooth', block: 'start' })
}

function onClick(root: HTMLElement, target: Element): void {
  if (target.closest('[data-problems-back]')) {
    const phrase = chosenPhrase(root)
    choose(root, null)
    phrase?.focus({ preventScroll: true })
    return
  }
  const phrase = target.closest<HTMLButtonElement>('[data-problem]')
  if (!phrase) return
  const isUndo = phrase.getAttribute('aria-pressed') === 'true'
  choose(root, isUndo ? null : phrase)
  if (!isUndo) void keepInView(root, phrase)
}

function followPointer(root: HTMLElement, { pointerType, clientX, clientY }: PointerEvent): void {
  if (prefersReducedMotion() || pointerType === 'touch' || !hasFinePointer()) return
  root.style.setProperty('--mx', ((clientX / window.innerWidth) * 2 - 1).toFixed(3))
  root.style.setProperty('--my', ((clientY / window.innerHeight) * 2 - 1).toFixed(3))
}

let controller: AbortController | null = null

function setupProblems(): void {
  if (controller) return
  const root = document.querySelector<HTMLElement>('[data-problems]')
  if (!root) return
  controller = new AbortController()
  const { signal } = controller
  // Delegato alla sezione: nel canvas @elia97/pannello rifà le frasi quando ne aggiunge o ne toglie una.
  root.addEventListener('click', (event) => onClick(root, event.target as Element), { signal })
  root.addEventListener('pointermove', (event) => followPointer(root, event), { signal })
}

function cleanupProblems(): void {
  controller?.abort()
  controller = null
}

export const bindProblems = createMotionBinding(setupProblems, cleanupProblems)
