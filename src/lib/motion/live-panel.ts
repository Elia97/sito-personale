import { createMotionBinding } from './binding'
import { prefersReducedMotion } from './media-queries'

const TYPING_INTERVAL_MS = 60

interface LivePanelParts {
  form: HTMLFormElement
  title: HTMLInputElement
  text: HTMLTextAreaElement | null
  previewTitle: HTMLElement | null
  previewText: HTMLElement | null
}

export function publishedArticle(
  typed: { title: string; text: string },
  fallback: { title: string; text: string },
): { title: string; text: string } {
  return {
    title: typed.title.trim() || fallback.title,
    text: typed.text.trim() || fallback.text,
  }
}

function partsOf(root: HTMLElement): LivePanelParts | null {
  const form = root.querySelector<HTMLFormElement>('[data-live-panel-form]')
  const title = root.querySelector<HTMLInputElement>('[data-live-panel-title]')
  if (!form || !title) return null
  return {
    form,
    title,
    text: root.querySelector<HTMLTextAreaElement>('[data-live-panel-text]'),
    previewTitle: root.querySelector<HTMLElement>('[data-live-panel-preview-title]'),
    previewText: root.querySelector<HTMLElement>('[data-live-panel-preview-text]'),
  }
}

function typeTitle({ title }: LivePanelParts, signal: AbortSignal): void {
  const target = title.dataset.text ?? ''
  if (prefersReducedMotion()) {
    title.value = target
    return
  }
  let typed = 0
  const timer = window.setInterval(() => {
    typed += 1
    title.value = target.slice(0, typed)
    if (typed >= target.length) window.clearInterval(timer)
  }, TYPING_INTERVAL_MS)
  const stop = (): void => window.clearInterval(timer)
  title.addEventListener('focus', stop, { once: true, signal })
  signal.addEventListener('abort', stop)
}

function followLivePanel(root: HTMLElement, signal: AbortSignal): void {
  const parts = partsOf(root)
  if (!parts || root.dataset.livePanelReady !== undefined) return
  root.dataset.livePanelReady = ''
  signal.addEventListener('abort', () => delete root.dataset.livePanelReady)

  const { form, title, text, previewTitle, previewText } = parts
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      observer.disconnect()
      if (title.value === '') typeTitle(parts, signal)
    },
    { threshold: 0.4 },
  )
  observer.observe(form)
  signal.addEventListener('abort', () => observer.disconnect())

  form.addEventListener(
    'submit',
    (event) => {
      event.preventDefault()
      const article = publishedArticle(
        { title: title.value, text: text?.value ?? '' },
        { title: title.dataset.text ?? '', text: text?.defaultValue ?? '' },
      )
      if (previewTitle) previewTitle.textContent = article.title
      if (previewText) previewText.textContent = article.text
      root.dataset.published = ''
    },
    { signal },
  )
}

let controller: AbortController | null = null

function setupLivePanels(): void {
  controller ??= new AbortController()
  for (const root of document.querySelectorAll<HTMLElement>('[data-live-panel]'))
    followLivePanel(root, controller.signal)
}

function cleanupLivePanels(): void {
  controller?.abort()
  controller = null
}

export const bindLivePanel = createMotionBinding(setupLivePanels, cleanupLivePanels)
