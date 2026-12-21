// @vitest-environment happy-dom

import { afterEach, describe, expect, it, vi } from 'vitest'

import { bindLivePanel, publishedArticle } from '@/lib/motion/live-panel'

const PANEL = `
  <div data-live-panel>
    <form data-live-panel-form>
      <input data-live-panel-title data-text="Le novità" />
      <textarea data-live-panel-text>Gli orari delle feste.</textarea>
      <button type="submit">Pubblica</button>
    </form>
    <h3 data-live-panel-preview-title>Gli orari di novembre</h3>
    <p data-live-panel-preview-text>Gli orari del mese.</p>
  </div>`

let intersect: (entries: Partial<IntersectionObserverEntry>[]) => void = () => {}

function renderPanel(reducedMotion: boolean, html = PANEL): HTMLElement {
  vi.stubGlobal('matchMedia', (media: string) => ({ media, matches: reducedMotion }))
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: (entries: Partial<IntersectionObserverEntry>[]) => void) {
        intersect = callback
      }
      observe(): void {}
      disconnect(): void {}
    },
  )
  document.body.innerHTML = html
  bindLivePanel()
  return document.querySelector<HTMLElement>('[data-live-panel]') as HTMLElement
}

const field = (root: HTMLElement): HTMLInputElement => root.querySelector('input') as HTMLInputElement
const text = (root: HTMLElement, selector: string): string | null => root.querySelector(selector)?.textContent ?? null

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('publishedArticle', () => {
  it('publishes what the visitor wrote', () => {
    expect(publishedArticle({ title: ' Prova ', text: 'Testo' }, { title: 'A', text: 'B' })).toEqual({
      title: 'Prova',
      text: 'Testo',
    })
  })

  it('falls back to the demo article for an empty field', () => {
    expect(publishedArticle({ title: '  ', text: '' }, { title: 'A', text: 'B' })).toEqual({ title: 'A', text: 'B' })
  })
})

describe('bindLivePanel — typing', () => {
  it('types the title once the section comes into view', () => {
    vi.useFakeTimers()
    const root = renderPanel(false)

    intersect([{ isIntersecting: true }])
    vi.advanceTimersByTime(60 * 3)

    expect(field(root).value).toBe('Le ')
    vi.runAllTimers()
    expect(field(root).value).toBe('Le novità')
  })

  it('writes the whole title at once with reduced motion', () => {
    const root = renderPanel(true)

    intersect([{ isIntersecting: true }])

    expect(field(root).value).toBe('Le novità')
  })

  it('waits until the section actually comes into view', () => {
    const root = renderPanel(true)

    intersect([{ isIntersecting: false }])

    expect(field(root).value).toBe('')
  })

  it('keeps what the visitor wrote before the section came into view', () => {
    const root = renderPanel(true)
    field(root).value = 'Il mio titolo'

    intersect([{ isIntersecting: true }])

    expect(field(root).value).toBe('Il mio titolo')
  })

  it('stops typing when the visitor takes the field', () => {
    vi.useFakeTimers()
    const root = renderPanel(false)
    intersect([{ isIntersecting: true }])
    vi.advanceTimersByTime(60 * 2)

    field(root).dispatchEvent(new Event('focus'))
    vi.runAllTimers()

    expect(field(root).value).toBe('Le')
  })
})

describe('bindLivePanel — publish', () => {
  it('moves the article into the preview on publish, without leaving the page', () => {
    const root = renderPanel(true)
    field(root).value = 'Prova del collaudo'
    const submit = new Event('submit', { cancelable: true })

    root.querySelector('form')?.dispatchEvent(submit)

    expect(submit.defaultPrevented).toBe(true)
    expect(text(root, '[data-live-panel-preview-title]')).toBe('Prova del collaudo')
    expect(text(root, '[data-live-panel-preview-text]')).toBe('Gli orari delle feste.')
    expect(root.dataset.published).toBe('')
  })

  it('binds each panel once, even when set up again', () => {
    const root = renderPanel(true)
    bindLivePanel()
    const submit = new Event('submit', { cancelable: true })

    root.querySelector('form')?.dispatchEvent(submit)

    expect(submit.defaultPrevented).toBe(true)
  })

  it('publishes without a text field or a preview, and skips a panel without its form', () => {
    const root = renderPanel(
      true,
      '<div data-live-panel><form data-live-panel-form><input data-live-panel-title /></form></div><div data-live-panel></div>',
    )
    intersect([{ isIntersecting: true }])
    const submit = new Event('submit', { cancelable: true })

    root.querySelector('form')?.dispatchEvent(submit)

    expect(field(root).value).toBe('')
    expect(root.dataset.published).toBe('')
    expect(document.querySelectorAll('[data-live-panel-ready]')).toHaveLength(1)
  })
})
