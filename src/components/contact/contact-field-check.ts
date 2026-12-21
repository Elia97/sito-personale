import { applyFieldErrors } from '@/components/forms/field-errors'

import { createMotionBinding } from '@/lib/motion'

const ANNOUNCE_DELAY_MS = 500

let controller: AbortController | null = null

const isChecked = (target: EventTarget | null): target is HTMLInputElement =>
  target instanceof HTMLInputElement && 'errorMissing' in target.dataset

function messageFor({ validity, dataset }: HTMLInputElement): string | undefined {
  if (validity.valueMissing) return dataset.errorMissing
  return validity.valid ? undefined : dataset.errorInvalid
}

function bindForm(form: HTMLFormElement, announcer: HTMLElement, signal: AbortSignal): void {
  const touched = new WeakSet<EventTarget>()
  let timer: ReturnType<typeof setTimeout> | undefined
  const silence = (): void => {
    clearTimeout(timer)
    announcer.textContent = ''
  }
  // Una regione sola per il modulo, con un ritardo: il lettore di schermo annuncia prima il campo che riceve il fuoco.
  const announce = (control: HTMLInputElement, message: string): void => {
    silence()
    const label = control.labels?.[0]?.textContent?.replace(/[\s*]+/g, ' ').trim()
    timer = setTimeout(() => {
      announcer.textContent = label ? `${label}: ${message}` : message
    }, ANNOUNCE_DELAY_MS)
  }

  form.addEventListener(
    'input',
    ({ target }) => {
      if (!isChecked(target)) return
      touched.add(target)
      if (target.validity.valid) silence()
    },
    { signal },
  )
  form.addEventListener('submit', silence, { signal })
  form.addEventListener(
    'focusout',
    ({ target }) => {
      if (!isChecked(target) || !touched.has(target)) return
      const message = messageFor(target)
      if (!message) return
      applyFieldErrors(form, { [target.name]: [message] })
      announce(target, message)
    },
    { signal },
  )
}

function setup(): void {
  controller?.abort()
  controller = new AbortController()
  for (const form of document.querySelectorAll<HTMLFormElement>('[data-contact-form]')) {
    const announcer = form.querySelector<HTMLElement>('[data-field-announcer]')
    if (announcer) bindForm(form, announcer, controller.signal)
  }
}

function cleanup(): void {
  controller?.abort()
  controller = null
}

export const bindContactFieldChecks = createMotionBinding(setup, cleanup)
