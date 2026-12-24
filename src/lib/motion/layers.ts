import { createMotionBinding } from './binding'
import { hasFinePointer, prefersReducedMotion } from './media-queries'
import openStyles from '@/styles/layers-open.css?url'

const LAYERS_SETTLE_MS = 700
const NO_BREAK_SPACE = '\u00a0'

type Under = 'wordpress' | 'astro'
type Field = 'title' | 'text'
type Moment = 'opened' | 'typed' | 'saved' | 'published'

const FIELDS: readonly Field[] = ['title', 'text']

let controller: AbortController | null = null
let opening: number | undefined
let published: Record<Field, string> | null = null

const find = <T extends HTMLElement>(root: HTMLElement, selector: string): T => root.querySelector(selector) as T
const inputFor = (root: HTMLElement, field: Field): HTMLInputElement | HTMLTextAreaElement =>
  find(root, `[data-layers-input="${field}"]`)
const readField = (root: HTMLElement, field: Field): string =>
  find(root, `[data-layers-write="${field}"]`).textContent as string

function writeField(root: HTMLElement, field: Field, value: string): void {
  for (const target of root.querySelectorAll(`[data-layers-write="${field}"]`))
    target.textContent = value || NO_BREAK_SPACE
}

function putUnder(root: HTMLElement, under: Under): void {
  root.dataset.under = under
  for (const choice of root.querySelectorAll<HTMLElement>('[data-layers-choose]'))
    choice.setAttribute('aria-pressed', String(choice.dataset.layersChoose === under))
}

const isReady = (button: HTMLElement): boolean => button.getAttribute('aria-disabled') !== 'true'

function reach(root: HTMLElement, moment: Moment): void {
  find(root, '[data-layers-save]').setAttribute('aria-disabled', String(moment !== 'typed'))
  find(root, '[data-layers-publish]').setAttribute('aria-disabled', String(moment !== 'saved'))
  const status = find(root, '[data-layers-status]')
  const message = status.dataset[moment] as string
  if (status.textContent !== message) status.textContent = message
}

function setOpen(root: HTMLElement, open: boolean): void {
  const opener = find(root, '[data-layers-open]')
  root.toggleAttribute('data-open', open)
  find(root, '[data-layers-pane]').inert = !open
  opener.inert = open
  opener.setAttribute('aria-expanded', String(open))
}

function openPane(root: HTMLElement): void {
  published = { title: readField(root, 'title'), text: readField(root, 'text') }
  for (const field of FIELDS) inputFor(root, field).value = published[field]
  setOpen(root, true)
  reach(root, 'opened')
  const first = hasFinePointer() ? inputFor(root, 'title') : find(root, '[data-layers-close]')
  first.focus({ preventScroll: true })
}

function closePane(root: HTMLElement): void {
  window.clearTimeout(opening)
  if (!published) return
  for (const field of FIELDS) writeField(root, field, published[field])
  published = null
  setOpen(root, false)
}

function leavePane(root: HTMLElement): void {
  if (!published) return
  closePane(root)
  find(root, '[data-layers-open]').focus({ preventScroll: true })
}

function requestPane(root: HTMLElement): void {
  const settles = root.dataset.under === 'wordpress' && !prefersReducedMotion()
  putUnder(root, 'astro')
  window.clearTimeout(opening)
  if (settles) opening = window.setTimeout(() => openPane(root), LAYERS_SETTLE_MS)
  else openPane(root)
}

function press(root: HTMLElement, target: Element): void {
  const choice = target.closest<HTMLElement>('[data-layers-choose]')
  if (choice) {
    closePane(root)
    putUnder(root, choice.dataset.layersChoose as Under)
  } else if (target.closest('[data-layers-open]')) requestPane(root)
  else if (target.closest('[data-layers-close]')) leavePane(root)
  else if (target.closest('[data-layers-publish][aria-disabled="false"]')) reach(root, 'published')
}

function linkStyles(): void {
  if (document.querySelector('[data-layers-styles]')) return
  const link = document.createElement('link')
  link.rel = 'stylesheet'
  link.href = openStyles
  link.dataset.layersStyles = ''
  document.head.append(link)
}

function setupLayers(): void {
  if (controller) return
  const root = document.querySelector<HTMLElement>('[data-layers]')
  if (!root) return
  controller = new AbortController()
  const { signal } = controller
  linkStyles()

  root.addEventListener('click', (event) => press(root, event.target as Element), { signal })
  root.addEventListener(
    'input',
    (event) => {
      const input = event.target as HTMLInputElement
      writeField(root, input.dataset.layersInput as Field, input.value)
      reach(root, 'typed')
    },
    { signal },
  )
  root.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()
      if (isReady(find(root, '[data-layers-save]'))) reach(root, 'saved')
    },
    { signal },
  )
  document.addEventListener('keydown', (event) => event.key === 'Escape' && leavePane(root), { signal })
  signal.addEventListener('abort', () => closePane(root))
}

function cleanupLayers(): void {
  controller?.abort()
  controller = null
}

export const bindLayers = createMotionBinding(setupLayers, cleanupLayers)
