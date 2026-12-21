import { createMotionBinding } from './binding'
import { isDesktopViewport, prefersReducedMotion } from './media-queries'

type SituationHint = { kind: 'default' } | { kind: 'match'; text: string } | { kind: 'empty' }

export function situationHint(
  choice: { work?: string | undefined; workTitle?: string | undefined } | null,
  template: string,
): SituationHint {
  if (!choice) return { kind: 'default' }
  if (!choice.work) return { kind: 'empty' }
  return { kind: 'match', text: template.replace('{work}', choice.workTitle ?? choice.work) }
}

interface SituationsParts {
  root: HTMLElement
  items: HTMLElement[]
  buttons: HTMLButtonElement[]
  hints: HTMLElement[]
  match: HTMLElement | null
  works: HTMLElement | null
  cards: HTMLElement[]
}

function partsOf(root: HTMLElement): SituationsParts {
  const works = document.querySelector<HTMLElement>('[data-situations-works]')
  return {
    root,
    items: [...root.querySelectorAll<HTMLElement>('[data-situation]')],
    buttons: [...root.querySelectorAll<HTMLButtonElement>('[data-situation] button')],
    hints: [...root.querySelectorAll<HTMLElement>('[data-situations-hint]')],
    match: root.querySelector<HTMLElement>('[data-situations-hint="match"]'),
    works,
    cards: [...(works?.querySelectorAll<HTMLElement>('[data-situations-work]') ?? [])],
  }
}

function showHint({ hints, match }: SituationsParts, hint: SituationHint): void {
  for (const element of hints) element.hidden = element.dataset.situationsHint !== hint.kind
  if (match && hint.kind === 'match') match.textContent = hint.text
}

function isFullyVisible(element: HTMLElement): boolean {
  const rect = element.getBoundingClientRect()
  return rect.top >= 0 && rect.bottom <= window.innerHeight
}

function revealWork(parts: SituationsParts, work: string): void {
  const { works, cards } = parts
  const card = cards.find((candidate) => candidate.dataset.situationsWork === work)
  if (!works || !card) return
  const behavior: ScrollBehavior = prefersReducedMotion() ? 'instant' : 'smooth'
  if (isDesktopViewport()) {
    if (!isFullyVisible(card)) card.scrollIntoView({ behavior, block: 'nearest' })
    return
  }
  works.scrollIntoView({ behavior, block: 'start' })
  const track = card.parentElement as HTMLElement
  const first = cards[0] as HTMLElement
  track.scrollTo({ left: card.offsetLeft - first.offsetLeft, behavior })
}

function choose(parts: SituationsParts, index: number | null): void {
  const { root, items, buttons, cards } = parts
  for (const [position, button] of buttons.entries()) button.setAttribute('aria-pressed', String(position === index))
  for (const [position, item] of items.entries()) item.toggleAttribute('data-chosen', position === index)
  root.toggleAttribute('data-has-choice', index !== null)

  const button = index === null ? null : buttons[index]
  const choice = button ? { work: button.dataset.situationWork, workTitle: button.dataset.situationWorkTitle } : null
  showHint(parts, situationHint(choice, parts.match?.dataset.template ?? '{work}'))

  const work = choice?.work
  for (const card of cards)
    card.toggleAttribute('data-dimmed', work !== undefined && card.dataset.situationsWork !== work)
  if (work) revealWork(parts, work)
}

function followSituations(root: HTMLElement, signal: AbortSignal): void {
  if (root.dataset.situationsReady !== undefined) return
  root.dataset.situationsReady = ''
  signal.addEventListener('abort', () => delete root.dataset.situationsReady)

  const parts = partsOf(root)
  for (const [index, button] of parts.buttons.entries()) {
    button.addEventListener(
      'click',
      () => choose(parts, button.getAttribute('aria-pressed') === 'true' ? null : index),
      { signal },
    )
  }
}

let controller: AbortController | null = null

function setupSituations(): void {
  controller ??= new AbortController()
  for (const root of document.querySelectorAll<HTMLElement>('[data-situations]'))
    followSituations(root, controller.signal)
}

function cleanupSituations(): void {
  controller?.abort()
  controller = null
}

export const bindSituations = createMotionBinding(setupSituations, cleanupSituations)
