// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const navigate = vi.fn()
vi.mock('astro:transitions/client', () => ({ navigate }))

beforeEach(() => {
  vi.resetModules()
  navigate.mockReset()
  sessionStorage.clear()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

async function load() {
  return import('./message-sent')
}

describe('il messaggio inviato', () => {
  it("dopo un invio riuscito va all'indirizzo che il modulo porta", async () => {
    const { showMessageSent } = await load()
    document.body.innerHTML = '<form data-sent-url="/contatti/inviato"></form>'

    showMessageSent(document.querySelector('form') as HTMLFormElement)

    expect(navigate).toHaveBeenCalledWith('/contatti/inviato')
  })

  it('aperto a mano torna al modulo, senza lasciare la pagina nella cronologia', async () => {
    const { bindMessageSentGuard } = await load()
    document.body.innerHTML = '<div data-message-sent data-contact-url="/contatti"></div>'

    bindMessageSentGuard()

    expect(navigate).toHaveBeenCalledWith('/contatti', { history: 'replace' })
  })

  it('dopo un invio riuscito resta dov’è', async () => {
    const { bindMessageSentGuard, showMessageSent } = await load()
    document.body.innerHTML = '<form data-sent-url="/contatti/inviato"></form>'
    showMessageSent(document.querySelector('form') as HTMLFormElement)
    navigate.mockReset()
    document.body.innerHTML = '<div data-message-sent data-contact-url="/contatti"></div>'

    bindMessageSentGuard()

    expect(navigate).not.toHaveBeenCalled()
  })

  it('sulle altre pagine non fa niente', async () => {
    const { bindMessageSentGuard } = await load()
    document.body.innerHTML = '<main></main>'

    bindMessageSentGuard()

    expect(navigate).not.toHaveBeenCalled()
  })
})

describe('il messaggio inviato, senza sessionStorage o senza indirizzi', () => {
  it('apre lo stesso la pagina quando sessionStorage non risponde', async () => {
    const { bindMessageSentGuard, showMessageSent } = await load()
    const denied = () => {
      throw new Error('denied')
    }
    vi.stubGlobal('sessionStorage', { getItem: denied, setItem: denied })
    document.body.innerHTML = '<form></form>'
    showMessageSent(document.querySelector('form') as HTMLFormElement)
    expect(navigate).toHaveBeenCalledWith('/')
    navigate.mockReset()
    document.body.innerHTML = '<div data-message-sent></div>'

    bindMessageSentGuard()

    expect(navigate).not.toHaveBeenCalled()
  })

  it('senza indirizzo del modulo torna alla home', async () => {
    const { bindMessageSentGuard } = await load()
    document.body.innerHTML = '<div data-message-sent></div>'

    bindMessageSentGuard()
    document.dispatchEvent(new Event('astro:before-swap'))

    expect(navigate).toHaveBeenCalledWith('/', { history: 'replace' })
  })
})
