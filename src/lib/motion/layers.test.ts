// @vitest-environment happy-dom

import { afterEach, describe, expect, it, vi } from 'vitest'

import { bindLayers } from '@/lib/motion/layers'

const PAGE = `
  <section data-layers data-under="wordpress">
    <h2 data-layers-write="title">Lascia WordPress</h2>
    <strong data-layers-write="title">Lascia WordPress</strong>
    <button type="button" data-layers-open aria-expanded="false">Premi il sito</button>
    <form data-layers-pane inert>
      <button type="button" data-layers-close>Chiudi</button>
      <input data-layers-input="title" />
      <textarea data-layers-input="text"></textarea>
      <button type="submit" data-layers-save aria-disabled="true">Salva</button>
      <button type="button" data-layers-publish aria-disabled="true">Pubblica</button>
      <p data-layers-status data-opened="Riscrivi" data-typed="Solo qui" data-saved="Da parte" data-published="Prova"></p>
    </form>
    <button type="button" data-layers-choose="wordpress" aria-pressed="true">Con WordPress</button>
    <button type="button" data-layers-choose="astro" aria-pressed="false">Con Astro</button>
    <p data-layers-write="text">Le pagine sono pronte.</p>
  </section>`

function renderPage({ finePointer = true, reducedMotion = true, html = PAGE } = {}): void {
  vi.stubGlobal('matchMedia', (media: string) => ({
    media,
    matches: media.includes('pointer') ? finePointer : reducedMotion,
  }))
  document.body.innerHTML = html
  bindLayers()
}

const at = <T extends HTMLElement>(selector: string): T => document.querySelector(selector) as T
const root = (): HTMLElement => at('[data-layers]')
const press = (name: string): void => at(`[data-layers-${name}]`).click()
const written = (field: string): (string | null)[] =>
  [...document.querySelectorAll(`[data-layers-write="${field}"]`)].map((target) => target.textContent)
const isOpen = (): boolean => root().hasAttribute('data-open')
const status = (): string | null => at('[data-layers-status]').textContent
const ready = (): string[] =>
  ['save', 'publish'].filter((name) => at(`[data-layers-${name}]`).getAttribute('aria-disabled') === 'false')

function type(field: string, value: string): void {
  const input = at<HTMLInputElement>(`[data-layers-input="${field}"]`)
  input.value = value
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('what lies under the site', () => {
  it('follows the pressed choice', () => {
    renderPage()
    press('choose="astro"')

    expect(root().dataset.under).toBe('astro')
    expect(at('[data-layers-choose="astro"]').getAttribute('aria-pressed')).toBe('true')
    expect(at('[data-layers-choose="wordpress"]').getAttribute('aria-pressed')).toBe('false')
  })

  it('closes the pane and puts the texts back when the choice changes', () => {
    renderPage()
    press('open')
    type('title', 'Il mio titolo')
    press('choose="wordpress"')

    expect(isOpen()).toBe(false)
    expect(written('title')).toEqual(['Lascia WordPress', 'Lascia WordPress'])
    expect(root().dataset.under).toBe('wordpress')
  })
})

describe('opening the pane', () => {
  it('fills the fields, moves the focus to the title and takes the opener out of reach', () => {
    renderPage()
    press('open')

    expect(root().dataset.under).toBe('astro')
    expect(at<HTMLInputElement>('[data-layers-input="title"]').value).toBe('Lascia WordPress')
    expect(at<HTMLTextAreaElement>('[data-layers-input="text"]').value).toBe('Le pagine sono pronte.')
    expect(document.activeElement).toBe(at('[data-layers-input="title"]'))
    expect(at('[data-layers-pane]').inert).toBe(false)
    expect(at('[data-layers-open]').inert).toBe(true)
    expect(at('[data-layers-open]').getAttribute('aria-expanded')).toBe('true')
    expect(status()).toBe('Riscrivi')
    expect(ready()).toEqual([])
  })

  it('leaves the keyboard of a phone closed, with the focus on Close', () => {
    renderPage({ finePointer: false })
    press('open')

    expect(document.activeElement).toBe(at('[data-layers-close]'))
  })

  it('waits for the layers to settle only when WordPress has to leave', () => {
    vi.useFakeTimers()
    renderPage({ reducedMotion: false })
    press('open')
    expect(root().dataset.under).toBe('astro')
    expect(isOpen()).toBe(false)
    vi.runAllTimers()
    expect(isOpen()).toBe(true)

    press('close')
    press('open')
    expect(isOpen()).toBe(true)
  })

  it.each([
    ['another choice', () => press('choose="wordpress"')],
    ['leaving the page', () => document.dispatchEvent(new Event('astro:before-swap'))],
  ])('is called off by %s while it waits', (_, interrupt) => {
    vi.useFakeTimers()
    renderPage({ reducedMotion: false })
    press('open')
    interrupt()
    vi.runAllTimers()

    expect(isOpen()).toBe(false)
  })
})

describe('the styles of the pane', () => {
  it('are linked once, and again when a page change has dropped them', () => {
    const links = () => document.head.querySelectorAll('[data-layers-styles]')
    renderPage()
    document.dispatchEvent(new Event('astro:page-load'))
    expect(links()).toHaveLength(1)

    links()[0]?.remove()
    document.dispatchEvent(new Event('astro:before-swap'))
    renderPage()
    expect(links()).toHaveLength(1)
  })
})

describe('writing in the pane', () => {
  it('rewrites every copy of the title, and only as text', () => {
    renderPage()
    press('open')
    type('title', '<b>Ciao</b>')
    type('text', 'Il mio testo')

    expect(written('title')).toEqual(['<b>Ciao</b>', '<b>Ciao</b>'])
    expect(document.querySelector('h2 b')).toBeNull()
    expect(written('text')).toEqual(['Il mio testo'])
  })

  it('holds the line of an emptied title', () => {
    renderPage()
    press('open')
    type('title', '')

    expect(written('title')).toEqual(['\u00a0', '\u00a0'])
  })

  it('goes from typed to saved to published, one step at a time and with no request', () => {
    const fetch = vi.fn()
    renderPage()
    vi.stubGlobal('fetch', fetch)
    press('open')
    press('publish')
    press('save')
    expect(status()).toBe('Riscrivi')

    type('title', 'Ciao')
    expect([status(), ready()]).toEqual(['Solo qui', ['save']])
    press('save')
    expect([status(), ready()]).toEqual(['Da parte', ['publish']])
    press('publish')
    expect([status(), ready()]).toEqual(['Prova', []])
    expect(fetch).not.toHaveBeenCalled()
  })
})

describe('leaving the pane', () => {
  it.each([
    ['Close', () => press('close')],
    ['Esc', () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))],
  ])('with %s puts everything back and returns the focus to the site', (_, leave) => {
    renderPage()
    press('open')
    type('title', 'Ciao')
    type('text', '')
    leave()

    expect(written('title')).toEqual(['Lascia WordPress', 'Lascia WordPress'])
    expect(written('text')).toEqual(['Le pagine sono pronte.'])
    expect(at('[data-layers-pane]').inert).toBe(true)
    expect(document.activeElement).toBe(at('[data-layers-open]'))
  })

  it('ignores Esc while the pane is closed, a second page load and a page without the section', () => {
    renderPage()
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    expect(document.activeElement).toBe(document.body)

    document.dispatchEvent(new Event('astro:page-load'))
    press('open')
    expect(isOpen()).toBe(true)

    document.dispatchEvent(new Event('astro:before-swap'))
    expect(() => renderPage({ html: '<main></main>' })).not.toThrow()
  })
})
