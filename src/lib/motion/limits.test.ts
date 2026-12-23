// @vitest-environment happy-dom

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { bindLimits, threadAcross, threadUpTheEdge } from '@/lib/motion/limits'

const side = (name: string, answer: number): string => `
  <div data-limits-side="${name}">
    <p data-limits-word>${name}</p>
    <div data-limits-answer="${answer}">Risposta ${answer}</div>
  </div>`
const PAGE = `
  <section data-limits>
    <ul>
      <li><button type="button" aria-pressed="false" data-limit="tu"><span>Gli orari</span></button></li>
      <li><button type="button" aria-pressed="false" data-limit="io"><span>Un plugin</span></button></li>
    </ul>
    ${side('tu', 0)}${side('io', 1)}
    <svg data-limits-thread><path></path><circle></circle></svg>
  </section>`

const animate = vi.fn()

function renderPage({ wide = true, reducedMotion = false, html = PAGE } = {}): void {
  vi.stubGlobal('matchMedia', (media: string) => ({
    media,
    matches: media.includes('min-width') ? wide : reducedMotion,
  }))
  document.body.innerHTML = html
  for (const shape of document.querySelectorAll('path, circle')) Object.assign(shape, { animate })
  bindLimits()
}

const root = (): HTMLElement => document.querySelector('[data-limits]') as HTMLElement
const request = (who: string): HTMLButtonElement => document.querySelector(`[data-limit="${who}"]`) as HTMLButtonElement
const litSides = (): (string | undefined)[] =>
  [...document.querySelectorAll<HTMLElement>('[data-limits-side][data-now]')].map((lit) => lit.dataset.limitsSide)
const answers = (): (string | null)[] =>
  [...document.querySelectorAll('[data-limits-answer][data-now]')].map((answer) => answer.textContent)
const threadPath = (): string | null | undefined => document.querySelector('path')?.getAttribute('d')

beforeEach(() => animate.mockClear())

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
})

const box = (left: number, top: number, width: number, height: number) => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
})

describe('the thread', () => {
  it('goes from the end of the request to just before the word, side by side', () => {
    const { path, end } = threadAcross(box(0, 0, 200, 40), box(700, 100, 160, 150))

    expect(path.startsWith('M218 20 ')).toBe(true)
    expect(end).toEqual({ x: 676, y: 183 })
    expect(path.endsWith('676 183')).toBe(true)
  })

  it('sags away from the word it is reaching', () => {
    const down = threadAcross(box(0, 0, 200, 40), box(700, 100, 160, 150)).path
    const up = threadAcross(box(0, 400, 200, 40), box(700, 100, 160, 150)).path

    expect(down).toContain(' -24 ')
    expect(up).toContain(' 464 ')
  })

  it('climbs the right edge in a single column, and stops beside the word', () => {
    const from = box(0, 400, 180, 44)
    const tu = threadUpTheEdge(from, box(0, 0, 106, 100), 'tu', 332)
    const io = threadUpTheEdge(from, box(240, 0, 92, 100), 'io', 332)

    expect(tu.path).toContain('L342 134')
    expect(tu.end).toEqual({ x: 120, y: 78 })
    expect(io.end).toEqual({ x: 224, y: 78 })
  })
})

describe('bindLimits', () => {
  it('starts with no request chosen and both words off', () => {
    renderPage()

    expect(root().hasAttribute('data-has-choice')).toBe(false)
    expect(litSides()).toEqual([])
    expect(answers()).toEqual([])
  })

  it('lights the word the request belongs to, with its answer and its thread', () => {
    renderPage()
    request('io').querySelector('span')?.click()

    expect(request('io').getAttribute('aria-pressed')).toBe('true')
    expect(litSides()).toEqual(['io'])
    expect(answers()).toEqual(['Risposta 1'])
    expect(threadPath()).toMatch(/^M/)
    expect(animate).toHaveBeenCalledTimes(2)
  })

  it('moves from one request to another, one at a time', () => {
    renderPage({ wide: false })
    request('io').click()
    request('tu').click()

    expect(request('io').getAttribute('aria-pressed')).toBe('false')
    expect(litSides()).toEqual(['tu'])
    expect(answers()).toEqual(['Risposta 0'])
  })

  it('goes back to the start when the chosen request is pressed again', () => {
    renderPage()
    request('tu').click()
    request('tu').click()

    expect(root().hasAttribute('data-has-choice')).toBe(false)
    expect(litSides()).toEqual([])
    expect(answers()).toEqual([])
  })
})

describe('bindLimits beyond the choice', () => {
  it('lays the thread without drawing it with reduced motion', () => {
    renderPage({ reducedMotion: true })
    request('tu').click()

    expect(threadPath()).toMatch(/^M/)
    expect(animate).not.toHaveBeenCalled()
  })

  it('lays the thread again on resize, only when a request is chosen', () => {
    renderPage()
    window.dispatchEvent(new Event('resize'))
    expect(threadPath()).toBeNull()

    request('tu').click()
    document.querySelector('path')?.removeAttribute('d')
    window.dispatchEvent(new Event('resize'))
    expect(threadPath()).toMatch(/^M/)
  })

  it('ignores a click outside the requests, a second page load and a page without the section', () => {
    renderPage()
    root().click()
    expect(root().hasAttribute('data-has-choice')).toBe(false)

    document.dispatchEvent(new Event('astro:page-load'))
    request('tu').click()
    expect(request('tu').getAttribute('aria-pressed')).toBe('true')

    document.dispatchEvent(new Event('astro:before-swap'))
    expect(() => renderPage({ html: '<main></main>' })).not.toThrow()
  })
})
