// @vitest-environment happy-dom
import { buildForm, submitButton, successBox } from '@test/helpers/action-form-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createActionFormBinding } from './action-submit'

beforeEach(() => {
  vi.restoreAllMocks()
})

describe('un invio riuscito con onSuccess', () => {
  async function submitLeaving(onSuccess: (form: HTMLFormElement) => void) {
    const form = buildForm()
    const submit = vi.fn(() => Promise.resolve({}))
    createActionFormBinding({ formSelector: '[data-contact-form]', buildPayload: () => ({}), submit, onSuccess })()
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledWith(form))
    return form
  }

  it("passa il form a onSuccess invece di svuotarlo e di scrivere l'esito", async () => {
    const form = await submitLeaving(vi.fn())

    expect(successBox(form).textContent).toBe('')
  })

  it('lascia il bottone in attesa, perché la pagina sta per cambiare', async () => {
    const form = await submitLeaving(vi.fn())

    expect(submitButton(form).getAttribute('aria-disabled')).toBe('true')
    expect(submitButton(form).textContent).toBe('Invio…')
  })
})

describe("l'etichetta di un bottone magnetico", () => {
  it("cambia il testo dell'etichetta e tiene lo span che il magnetico sposta", async () => {
    const form = buildForm()
    submitButton(form).innerHTML = '<span data-magnetic-label>Invia</span>'
    const submit = vi.fn(() => new Promise<{ error?: unknown }>(() => undefined))
    createActionFormBinding({ formSelector: '[data-contact-form]', buildPayload: () => ({}), submit })()

    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))

    const label = submitButton(form).querySelector('[data-magnetic-label]')
    expect(label?.textContent).toBe('Invio…')
  })
})
