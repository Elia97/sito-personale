import { createMotionBinding } from '@/lib/motion'

const FEEDBACK_MS = 2000

let controller: AbortController | null = null

function bindCopy(button: HTMLButtonElement, label: HTMLElement, status: HTMLElement, signal: AbortSignal): void {
  const idle = label.textContent
  let timer: ReturnType<typeof setTimeout> | undefined
  const show = (message = ''): void => {
    clearTimeout(timer)
    label.textContent = message
    status.textContent = message
    timer = setTimeout(() => {
      label.textContent = idle
      status.textContent = ''
    }, FEEDBACK_MS)
  }
  const { copy = '', i18nCopied, i18nCopyFailed } = button.dataset
  button.addEventListener(
    'click',
    () => {
      navigator.clipboard.writeText(copy).then(
        () => show(i18nCopied),
        () => show(i18nCopyFailed),
      )
    },
    { signal },
  )
}

function setup(): void {
  controller?.abort()
  controller = new AbortController()
  for (const root of document.querySelectorAll<HTMLElement>('[data-copy-root]')) {
    const button = root.querySelector<HTMLButtonElement>('button[data-copy]')
    const label = root.querySelector<HTMLElement>('[data-copy-label]')
    const status = root.querySelector<HTMLElement>('[data-copy-status]')
    if (button && label && status) bindCopy(button, label, status, controller.signal)
  }
}

function cleanup(): void {
  controller?.abort()
  controller = null
}

export const bindCopyButtons = createMotionBinding(setup, cleanup)
