// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { bindContactFieldChecks } from './contact-field-check'

function renderForm(): { form: HTMLFormElement; email: HTMLInputElement; slot: HTMLElement; announcer: HTMLElement } {
  document.body.innerHTML = `
    <form data-contact-form novalidate>
      <label for="email">Email <span aria-hidden="true">*</span></label>
      <input id="email" name="email" type="email" required pattern="[^@\\s]+@[^@\\s]+\\.[^@\\s]+"
        data-error-missing="Mi serve un'email" data-error-invalid="Email incompleta"
        aria-describedby="email-error" aria-invalid="false" />
      <p id="email-error" data-field-error="email"></p>
      <input id="other" name="other" />
      <textarea id="note" name="note"></textarea>
      <p data-field-announcer aria-live="polite"></p>
    </form>`
  bindContactFieldChecks()
  return {
    form: document.querySelector('form') as HTMLFormElement,
    email: document.querySelector('#email') as HTMLInputElement,
    slot: document.querySelector('#email-error') as HTMLElement,
    announcer: document.querySelector('[data-field-announcer]') as HTMLElement,
  }
}

function type(input: HTMLInputElement, value: string): void {
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

const leave = (input: HTMLElement) => input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

describe("l'errore all'uscita dal campo", () => {
  it('non compare uscendo da un campo che non si è toccato', () => {
    const { email, slot } = renderForm()

    leave(email)

    expect(slot.textContent).toBe('')
    expect(email.getAttribute('aria-invalid')).toBe('false')
  })

  it('non compare mentre si scrive', () => {
    const { email, slot } = renderForm()

    type(email, 'davide@agenzia')

    expect(slot.textContent).toBe('')
  })

  it("dice che manca l'email a chi la cancella ed esce", () => {
    const { email, slot } = renderForm()

    type(email, 'd')
    type(email, '')
    leave(email)

    expect(slot.textContent).toBe("Mi serve un'email")
    expect(email.getAttribute('aria-invalid')).toBe('true')
  })

  it('dice che cosa controllare a chi esce da un indirizzo senza dominio', () => {
    const { email, slot } = renderForm()

    type(email, 'davide@agenzia')
    leave(email)

    expect(slot.textContent).toBe('Email incompleta')
  })

  it('lascia in pace un indirizzo completo', () => {
    const { email, slot } = renderForm()

    type(email, 'davide@agenzia.it')
    leave(email)

    expect(slot.textContent).toBe('')
  })
})

describe("l'annuncio dell'errore", () => {
  it("annuncia l'errore con l'etichetta del campo, dopo che il fuoco si è spostato", () => {
    const { email, announcer } = renderForm()

    type(email, 'davide@agenzia')
    leave(email)
    expect(announcer.textContent).toBe('')

    vi.advanceTimersByTime(500)
    expect(announcer.textContent).toBe('Email: Email incompleta')
  })

  it("non annuncia due volte l'errore che l'invio riporta sul campo", () => {
    const { form, email, announcer } = renderForm()

    type(email, 'davide@agenzia')
    leave(email)
    form.dispatchEvent(new Event('submit', { cancelable: true }))
    vi.advanceTimersByTime(500)

    expect(announcer.textContent).toBe('')
  })

  it("svuota l'annuncio quando il campo torna valido", () => {
    const { email, announcer } = renderForm()

    type(email, 'davide@agenzia')
    leave(email)
    vi.advanceTimersByTime(500)
    type(email, 'davide@agenzia.it')

    expect(announcer.textContent).toBe('')
  })
})

describe('gli altri campi e il cambio di pagina', () => {
  it('ignora i campi senza messaggi, input o textarea che siano', () => {
    const { form, announcer } = renderForm()
    const other = form.querySelector('#other') as HTMLInputElement
    const note = form.querySelector('#note') as HTMLTextAreaElement

    type(other, 'x')
    note.dispatchEvent(new Event('input', { bubbles: true }))
    leave(other)
    vi.advanceTimersByTime(500)

    expect(announcer.textContent).toBe('')
  })

  it("annuncia il solo messaggio quando il campo non ha un'etichetta", () => {
    const { form, email, announcer } = renderForm()
    form.querySelector('label')?.remove()

    type(email, 'davide@agenzia')
    leave(email)
    vi.advanceTimersByTime(500)

    expect(announcer.textContent).toBe('Email incompleta')
  })

  it('lascia stare un modulo senza regione di annuncio', () => {
    const { form, email, slot } = renderForm()
    form.querySelector('[data-field-announcer]')?.remove()
    bindContactFieldChecks()

    type(email, 'davide@agenzia')
    leave(email)

    expect(slot.textContent).toBe('')
  })

  it('smette di controllare quando la pagina cambia', () => {
    const { email, slot } = renderForm()
    document.dispatchEvent(new Event('astro:before-swap'))
    document.dispatchEvent(new Event('astro:before-swap'))

    type(email, 'davide@agenzia')
    leave(email)

    expect(slot.textContent).toBe('')
  })
})
