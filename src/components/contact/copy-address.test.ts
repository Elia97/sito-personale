// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { bindCopyButtons } from './copy-address'

function render(): { button: HTMLButtonElement; label: HTMLElement; status: HTMLElement } {
  document.body.innerHTML = `
    <span data-copy-root>
      <button type="button" data-copy="email@example.test" data-i18n-copied="Copiato" data-i18n-copy-failed="Non copiato">
        <span data-copy-label>Copia l'indirizzo</span>
      </button>
      <span data-copy-status role="status"></span>
    </span>`
  bindCopyButtons()
  return {
    button: document.querySelector('button') as HTMLButtonElement,
    label: document.querySelector('[data-copy-label]') as HTMLElement,
    status: document.querySelector('[data-copy-status]') as HTMLElement,
  }
}

const writeText = vi.fn<(text: string) => Promise<void>>()

beforeEach(() => {
  vi.useFakeTimers()
  writeText.mockReset().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { clipboard: { writeText } })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('copia l’indirizzo', () => {
  it("copia l'indirizzo e per due secondi dice «Copiato», poi torna com'era", async () => {
    const { button, label, status } = render()

    button.click()
    await vi.waitFor(() => expect(label.textContent).toBe('Copiato'))
    expect(writeText).toHaveBeenCalledWith('email@example.test')
    expect(status.textContent).toBe('Copiato')

    vi.advanceTimersByTime(2000)
    expect(label.textContent).toBe("Copia l'indirizzo")
    expect(status.textContent).toBe('')
  })

  it('dice che non ci è riuscito quando gli appunti rifiutano', async () => {
    writeText.mockRejectedValue(new Error('denied'))
    const { button, label } = render()

    button.click()

    await vi.waitFor(() => expect(label.textContent).toBe('Non copiato'))
  })

  it('un secondo clic riparte da capo invece di sommare i tempi', async () => {
    const { button, label } = render()

    button.click()
    await vi.waitFor(() => expect(label.textContent).toBe('Copiato'))
    vi.advanceTimersByTime(1500)
    button.click()
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledTimes(2))
    await Promise.resolve()
    vi.advanceTimersByTime(1000)

    expect(label.textContent).toBe('Copiato')
  })
})

describe('copia l’indirizzo, i casi limite', () => {
  it('senza i testi d’esito torna vuoto, e poi com’era', async () => {
    const { button, label } = render()
    button.removeAttribute('data-i18n-copied')
    bindCopyButtons()

    button.click()
    await vi.waitFor(() => expect(writeText).toHaveBeenCalled())
    await Promise.resolve()
    expect(label.textContent).toBe('')

    vi.advanceTimersByTime(2000)
    expect(label.textContent).toBe("Copia l'indirizzo")
  })

  it('copia una stringa vuota da un bottone senza indirizzo', async () => {
    const { button } = render()
    button.removeAttribute('data-copy')
    button.setAttribute('data-copy', '')
    bindCopyButtons()

    button.click()

    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith(''))
  })

  it('lascia stare un bottone a cui manca la regione di stato', () => {
    const { button } = render()
    document.querySelector('[data-copy-status]')?.remove()
    bindCopyButtons()

    button.click()

    expect(writeText).not.toHaveBeenCalled()
  })

  it('smette di copiare quando la pagina cambia', () => {
    const { button } = render()
    document.dispatchEvent(new Event('astro:before-swap'))
    document.dispatchEvent(new Event('astro:before-swap'))

    button.click()

    expect(writeText).not.toHaveBeenCalled()
  })
})
