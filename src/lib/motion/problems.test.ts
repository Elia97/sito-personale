// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { piecesOf } from '@/lib/motion/problem-pieces'
import { bindProblems } from '@/lib/motion/problems'

const PAGE = `
  <section data-problems>
    <ul>
      <li><button type="button" aria-pressed="false" data-problem="sito"><span>Il sito</span></button></li>
      <li><button type="button" aria-pressed="false" data-problem="domanda"><span>Non so</span></button></li>
    </ul>
    <button type="button" data-problems-back>Le altre frasi</button>
    <div>${'<i data-problems-piece></i>'.repeat(14)}</div>
    <div><p data-problems-answer>Un sito nuovo</p><p data-problems-answer>Lo capiamo insieme</p></div>
  </section>`

const scrollIntoView = vi.fn()

function renderPage({ wide = true, reducedMotion = false, finePointer = true, html = PAGE } = {}): void {
  vi.stubGlobal('matchMedia', (media: string) => ({
    media,
    matches: media.includes('min-width') ? wide : media.includes('pointer') ? finePointer : reducedMotion,
  }))
  document.body.innerHTML = html
  const list = document.querySelector('ul')
  if (list) Object.assign(list, { scrollIntoView, getAnimations: () => [{ finished: Promise.resolve() }] })
  bindProblems()
}

const root = (): HTMLElement => document.querySelector('[data-problems]') as HTMLElement
const phrase = (drawing: string): HTMLButtonElement =>
  document.querySelector(`[data-problem="${drawing}"]`) as HTMLButtonElement
const answer = (): string | undefined =>
  document.querySelector<HTMLElement>('[data-problems-answer][data-now]')?.textContent
const firstPiece = (name: string): string =>
  (document.querySelector('[data-problems-piece]') as HTMLElement).style.getPropertyValue(name)
const place = (selector: string, rect: Partial<DOMRect>): void => {
  const element = document.querySelector<HTMLElement>(selector)
  if (element) element.getBoundingClientRect = () => rect as DOMRect
}
const movePointer = (pointerType: string): void => {
  const event = new PointerEvent('pointermove', { pointerType, clientX: window.innerWidth, clientY: 0, bubbles: true })
  root().dispatchEvent(event)
}

beforeEach(() => scrollIntoView.mockClear())

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
})

describe('bindProblems', () => {
  it('starts with no phrase chosen and no answer', () => {
    renderPage()

    expect(phrase('sito').getAttribute('aria-pressed')).toBe('false')
    expect(answer()).toBeUndefined()
  })

  it('arranges the pieces for the chosen phrase and shows its answer', () => {
    renderPage()
    phrase('sito').querySelector('span')?.click()

    expect(phrase('sito').getAttribute('aria-pressed')).toBe('true')
    expect(phrase('sito').closest('li')?.hasAttribute('data-now')).toBe(true)
    expect(root().hasAttribute('data-has-choice')).toBe(true)
    expect(answer()).toBe('Un sito nuovo')
    expect(firstPiece('--w')).toBe('100.00%')
  })

  it('moves from one phrase to another, one at a time', () => {
    renderPage()
    phrase('sito').click()
    phrase('domanda').click()

    expect(phrase('sito').getAttribute('aria-pressed')).toBe('false')
    expect(answer()).toBe('Lo capiamo insieme')
    expect(document.querySelectorAll('[data-problems-answer][data-now]')).toHaveLength(1)
  })

  it('goes back to the heap when the chosen phrase is pressed again', () => {
    renderPage()
    phrase('sito').click()
    phrase('sito').click()

    expect(root().hasAttribute('data-has-choice')).toBe(false)
    expect(answer()).toBeUndefined()
    expect(firstPiece('--r')).toBe(piecesOf('mucchio')[0]?.['--r'])
  })
})

describe('bindProblems beyond the phrases', () => {
  it('goes back to the list from its button, with the focus on the phrase that was chosen', () => {
    renderPage({ wide: false })
    phrase('domanda').click()
    document.querySelector<HTMLButtonElement>('[data-problems-back]')?.click()

    expect(root().hasAttribute('data-has-choice')).toBe(false)
    expect(document.activeElement).toBe(phrase('domanda'))
  })

  it('ignores a click outside the phrases, and a page without the section', () => {
    renderPage()
    root().click()
    expect(root().hasAttribute('data-has-choice')).toBe(false)

    document.dispatchEvent(new Event('astro:before-swap'))
    expect(() => renderPage({ html: '<main></main>' })).not.toThrow()
  })

  it('binds the section once when the page load fires again', () => {
    renderPage()
    document.dispatchEvent(new Event('astro:page-load'))
    phrase('sito').click()

    expect(phrase('sito').getAttribute('aria-pressed')).toBe('true')
  })
})

describe('bindProblems in a single column', () => {
  it.each([
    ['above the viewport', { top: 40 }, { bottom: 500 }],
    ['below the fold', { top: 200 }, { bottom: 5000 }],
  ])('scrolls to the phrase when phrase or answer ends %s', async (_where, list, last) => {
    renderPage({ wide: false })
    place('ul', list)
    place('[data-problems-answer]', last)
    phrase('sito').click()

    await vi.waitFor(() => expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' }))
  })

  it('jumps instead of scrolling with reduced motion', async () => {
    renderPage({ wide: false, reducedMotion: true })
    place('ul', { top: 0 })
    phrase('sito').click()

    await vi.waitFor(() => expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'start' }))
  })

  it('stays still when everything is in view, or when the choice is undone meanwhile', async () => {
    renderPage({ wide: false })
    place('ul', { top: 200 })
    place('[data-problems-answer]', { bottom: 500 })
    phrase('sito').click()
    await new Promise((resolve) => setTimeout(resolve))

    place('ul', { top: 0 })
    phrase('domanda').click()
    phrase('domanda').click()
    await new Promise((resolve) => setTimeout(resolve))

    expect(scrollIntoView).not.toHaveBeenCalled()
  })
})

describe('the heap and the pointer', () => {
  it('leans towards the pointer', () => {
    renderPage()
    movePointer('mouse')

    expect(root().style.getPropertyValue('--mx')).toBe('1.000')
    expect(root().style.getPropertyValue('--my')).toBe('-1.000')
  })

  it.each([
    ['a finger', { finePointer: true }, 'touch'],
    ['reduced motion', { reducedMotion: true }, 'mouse'],
    ['a coarse pointer', { finePointer: false }, 'mouse'],
  ])('stays still with %s', (_name, media, pointerType) => {
    renderPage(media)
    movePointer(pointerType)

    expect(root().style.getPropertyValue('--mx')).toBe('')
  })
})
