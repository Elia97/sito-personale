import { navigate } from 'astro:transitions/client'

import { createMotionBinding } from '@/lib/motion'

const SENT_KEY = 'contact:sent'

function readFlag(): boolean {
  try {
    return sessionStorage.getItem(SENT_KEY) === '1'
  } catch {
    return true
  }
}

function writeFlag(): void {
  try {
    sessionStorage.setItem(SENT_KEY, '1')
  } catch {
    return
  }
}

export function showMessageSent(form: HTMLFormElement): void {
  writeFlag()
  void navigate(form.dataset.sentUrl ?? '/')
}

function setup(): void {
  const page = document.querySelector<HTMLElement>('[data-message-sent]')
  if (page && !readFlag()) void navigate(page.dataset.contactUrl ?? '/', { history: 'replace' })
}

export const bindMessageSentGuard = createMotionBinding(setup, () => undefined)
