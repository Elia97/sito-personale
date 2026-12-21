// La variante `work-open` di src/styles/globals.css legge `data-work-open`.
import { createMotionBinding } from './binding'
import { isDesktopViewport, prefersReducedMotion } from './media-queries'

const OPEN = 'data-work-open'

type ScopedTransition = (update: () => void) => { finished: Promise<void>; ready: Promise<void> }

function items(list: HTMLElement): HTMLElement[] {
  return [...list.querySelectorAll<HTMLElement>('[data-work]')]
}

function setOpen(item: HTMLElement, open: boolean): void {
  item.toggleAttribute(OPEN, open)
  item.querySelector('[data-work-toggle]')?.setAttribute('aria-expanded', String(open))
}

function nameForTransition(list: HTMLElement, named: boolean): void {
  items(list).forEach((item, index) => {
    item.style.setProperty('view-transition-name', named ? `work-${String(index)}` : '')
    item.style.setProperty('view-transition-class', named ? 'work' : '')
  })
}

function transitionFor(list: HTMLElement): ScopedTransition | null {
  if (prefersReducedMotion()) return null
  const scoped = (list as HTMLElement & { startViewTransition?: ScopedTransition }).startViewTransition
  if (scoped) return scoped.bind(list)
  if (typeof document.startViewTransition === 'function') return document.startViewTransition.bind(document)
  return null
}

async function withTransition(list: HTMLElement, update: () => void): Promise<void> {
  const start = transitionFor(list)
  if (!start) {
    update()
    return
  }
  nameForTransition(list, true)
  const transition = start(update)
  transition.ready.catch(() => {})
  try {
    await transition.finished
  } catch {
    // Una transizione saltata ha comunque applicato l'aggiornamento.
  } finally {
    nameForTransition(list, false)
  }
}

export async function toggleWork(list: HTMLElement, item: HTMLElement): Promise<void> {
  const opening = !item.hasAttribute(OPEN)
  const current = list.querySelector<HTMLElement>(`[${OPEN}]`)
  await withTransition(list, () => {
    if (current && current !== item) setOpen(current, false)
    setOpen(item, opening)
  })
  if (opening && !isDesktopViewport()) {
    item.scrollIntoView({ block: 'start', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
}

function announce(list: HTMLElement): void {
  const status = document.querySelector<HTMLElement>('[data-work-status]')
  if (!status) return
  const shown = items(list).filter((item) => !item.hidden).length
  status.textContent = (status.dataset.template ?? '').replace('{count}', String(shown))
}

export async function filterWorks(list: HTMLElement, filters: HTMLElement, category: string): Promise<void> {
  for (const button of filters.querySelectorAll<HTMLElement>('[data-filter]')) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category))
  }
  await withTransition(list, () => {
    const all = items(list)
    for (const item of all) {
      item.hidden = category !== 'all' && !(item.dataset.categories ?? '').split(' ').includes(category)
    }
    const open = list.querySelector<HTMLElement>(`[${OPEN}]`)
    if (open?.hidden) {
      setOpen(open, false)
      const first = all.find((item) => !item.hidden)
      if (first) setOpen(first, true)
    }
  })
  announce(list)
}

let controller: AbortController | null = null

function setupWorkList(): void {
  const list = document.querySelector<HTMLElement>('[data-work-list]')
  if (!list || controller) return
  controller = new AbortController()
  const { signal } = controller

  list.addEventListener(
    'click',
    (event) => {
      const toggle = (event.target as Element).closest('[data-work-toggle]')
      const item = toggle?.closest<HTMLElement>('[data-work]')
      if (item) void toggleWork(list, item)
    },
    { signal },
  )

  const filters = document.querySelector<HTMLElement>('[data-work-filters]')
  filters?.addEventListener(
    'click',
    (event) => {
      const button = (event.target as Element).closest<HTMLElement>('[data-filter]')
      if (button?.dataset.filter && button.getAttribute('aria-pressed') !== 'true') {
        void filterWorks(list, filters, button.dataset.filter)
      }
    },
    { signal },
  )
}

function cleanupWorkList(): void {
  controller?.abort()
  controller = null
}

export const bindWorkList = createMotionBinding(setupWorkList, cleanupWorkList)
