// @vitest-environment happy-dom

import { afterEach, describe, expect, it, vi } from 'vitest'

import { bindPageView } from '@/lib/motion/page-view'

const FIELDS = [
  { selector: 'h1', label: 'Titolo' },
  { selector: '.intro', label: 'Occhiello' },
  { selector: 'p', label: 'Testo' },
  { selector: 'a:not(:has(*))', label: 'Pulsante' },
]
const PAGE = `
  <main>
    <h1>Cambi tecnologia</h1>
    <p class="intro">Da WordPress</p>
    <p>Rifaccio il sito</p>
    <a href="/contatti">Scrivimi</a>
    <button type="button" data-page-view-toggle aria-pressed="false">Guarda</button>
    <div hidden data-page-view data-fields='${JSON.stringify(FIELDS)}' data-code-label="Lo sviluppo io">
      <button type="button" data-page-view-close>Torna</button>
    </div>
  </main>`

function renderPage(html = PAGE): void {
  document.body.innerHTML = html
  bindPageView()
}

const find = <T extends HTMLElement>(selector: string): T => document.querySelector(selector) as T
const toggle = (): HTMLButtonElement => find('[data-page-view-toggle]')
const isOpen = (): boolean => document.documentElement.dataset.pageViewOpen !== undefined
const press = (key: string): void => {
  document.dispatchEvent(new KeyboardEvent('keydown', { key }))
}

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.restoreAllMocks()
})

describe('opening the page view', () => {
  it('turns every text into a field with the name it has in the panel', () => {
    renderPage()
    toggle().click()

    expect(isOpen()).toBe(true)
    expect(toggle().getAttribute('aria-pressed')).toBe('true')
    expect(find('h1').getAttribute('contenteditable')).toBe('plaintext-only')
    expect(find('h1').getAttribute('aria-label')).toBe('Titolo')
    expect(document.activeElement).toBe(find('[data-page-view-close]'))
  })

  it('takes its styles along, and shows the bar only once they are there', () => {
    renderPage()

    expect(find('[data-page-view]').hidden).toBe(false)
    expect(document.adoptedStyleSheets).toHaveLength(1)
  })

  it('names a text once, by the first field that matches it', () => {
    renderPage()
    toggle().click()

    expect(find('.intro').dataset.pageField).toBe('Occhiello')
    expect(find('p:not(.intro)').dataset.pageField).toBe('Testo')
  })

  it('stops the links of the page while it is open, and only then', () => {
    renderPage()
    const click = (selector: string): boolean =>
      find(selector).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    toggle().click()
    expect(click('a')).toBe(false)
    expect(click('h1')).toBe(true)

    toggle().click()
    const reachedTheLink = vi.fn((event: Event) => event.preventDefault())
    find('a').addEventListener('click', (event) => {
      expect(event.defaultPrevented).toBe(false)
      reachedTheLink(event)
    })
    click('a')
    expect(reachedTheLink).toHaveBeenCalledOnce()
  })
})

describe('closing the page view', () => {
  it.each([
    ['its button', () => find('[data-page-view-close]').click()],
    ['Escape', () => press('Escape')],
    ['the toggle', () => toggle().click()],
  ])('puts every text back with %s, and the focus on the toggle', (_name, close) => {
    renderPage()
    toggle().click()
    find('h1').textContent = 'Un altro titolo'
    close()

    expect(isOpen()).toBe(false)
    expect(find('h1').outerHTML).toBe('<h1>Cambi tecnologia</h1>')
    expect(toggle().getAttribute('aria-pressed')).toBe('false')
    expect(document.activeElement).toBe(toggle())
  })

  it('stays as it is with another key, or with Escape when it is already closed', () => {
    renderPage()
    press('Escape')
    expect(isOpen()).toBe(false)

    toggle().click()
    press('a')
    expect(isOpen()).toBe(true)
  })

  it('closes before the page is swapped, and binds the next one', () => {
    renderPage()
    toggle().click()
    document.dispatchEvent(new Event('astro:before-swap'))
    expect(isOpen()).toBe(false)

    document.dispatchEvent(new Event('astro:page-load'))
    document.dispatchEvent(new Event('astro:page-load'))
    toggle().click()
    expect(isOpen()).toBe(true)
  })

  it('does nothing on a page without it', () => {
    expect(() => renderPage('<main></main>')).not.toThrow()
  })
})
