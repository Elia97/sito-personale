import { createMotionBinding } from './binding'
import styles from '@/styles/page-view.css?inline'

export interface PageField {
  selector: string
  label: string
}

interface OpenView {
  close: () => void
}

function openPageView(main: HTMLElement, fields: readonly PageField[]): OpenView {
  const restores: (() => void)[] = []
  const controller = new AbortController()
  const seen = new Set<Element>()

  for (const { selector, label } of fields) {
    for (const field of main.querySelectorAll<HTMLElement>(selector)) {
      if (seen.has(field)) continue
      seen.add(field)
      const text = field.textContent
      field.dataset.pageField = label
      // Un browser senza `plaintext-only` ignora il valore: il testo resta contornato e non si riscrive.
      field.setAttribute('contenteditable', 'plaintext-only')
      field.setAttribute('role', 'textbox')
      field.setAttribute('aria-label', label)
      field.spellcheck = false
      restores.push(() => {
        if (field.textContent !== text) field.textContent = text
        delete field.dataset.pageField
        for (const name of ['contenteditable', 'role', 'aria-label', 'spellcheck']) field.removeAttribute(name)
      })
    }
  }

  main.addEventListener(
    'click',
    (event) => {
      if ((event.target as Element).closest('a')) event.preventDefault()
    },
    { capture: true, signal: controller.signal },
  )
  document.documentElement.dataset.pageViewOpen = ''

  return {
    close: () => {
      controller.abort()
      for (const restore of restores) restore()
      delete document.documentElement.dataset.pageViewOpen
    },
  }
}

let sheet: CSSStyleSheet | null = null

function adoptStyles(): void {
  if (sheet) return
  sheet = new CSSStyleSheet()
  sheet.replaceSync(styles)
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet]
}

let controller: AbortController | null = null
let view: OpenView | null = null

function setupPageView(): void {
  if (controller) return
  const root = document.querySelector<HTMLElement>('[data-page-view]')
  const toggle = document.querySelector<HTMLButtonElement>('[data-page-view-toggle]')
  const main = root?.closest('main')
  if (!root || !toggle || !main) return
  controller = new AbortController()
  const { signal } = controller
  adoptStyles()
  root.hidden = false
  const closer = root.querySelector('[data-page-view-close]') as HTMLButtonElement

  const open = (): void => {
    view = openPageView(main, JSON.parse(root.dataset.fields as string) as PageField[])
    document.documentElement.style.setProperty('--page-view-code', JSON.stringify(root.dataset.codeLabel))
    toggle.setAttribute('aria-pressed', 'true')
    closer.focus({ preventScroll: true })
  }
  const close = (): void => {
    if (!view) return
    view.close()
    view = null
    toggle.setAttribute('aria-pressed', 'false')
    toggle.focus({ preventScroll: true })
  }

  toggle.addEventListener('click', () => (view ? close() : open()), { signal })
  closer.addEventListener('click', close, { signal })
  document.addEventListener('keydown', (event) => event.key === 'Escape' && close(), { signal })
}

function cleanupPageView(): void {
  view?.close()
  view = null
  controller?.abort()
  controller = null
}

export const bindPageView = createMotionBinding(setupPageView, cleanupPageView)
