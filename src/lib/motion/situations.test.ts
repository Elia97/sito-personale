// @vitest-environment happy-dom

import { afterEach, describe, expect, it, vi } from 'vitest'

import { bindSituations, situationHint } from '@/lib/motion/situations'

const PAGE = `
  <section data-situations>
    <p>
      <span data-situations-hint="default">Scegline una</span>
      <span data-situations-hint="match" data-template="Sotto si accende {work}" hidden></span>
      <span data-situations-hint="empty" hidden>Scrivimi</span>
    </p>
    <ul>
      <li data-situation><h3><button type="button" aria-pressed="false">Excel</button></h3></li>
      <li data-situation>
        <h3><button type="button" aria-pressed="false" data-situation-work="buondy" data-situation-work-title="Buondy">Prenotazioni</button></h3>
      </li>
    </ul>
  </section>
  <section data-situations-works>
    <ul>
      <li data-situations-work="pmli"></li>
      <li data-situations-work="buondy"></li>
    </ul>
  </section>`

const scrollIntoView = vi.fn()
const scrollTo = vi.fn()

function renderPage(desktop: boolean, { reducedMotion = false, html = PAGE } = {}): void {
  vi.stubGlobal('matchMedia', (media: string) => ({
    media,
    matches: media.includes('min-width') ? desktop : reducedMotion,
  }))
  document.body.innerHTML = html
  for (const element of document.querySelectorAll<HTMLElement>('[data-situations-works], [data-situations-work]')) {
    element.scrollIntoView = scrollIntoView
  }
  const track = document.querySelector<HTMLElement>('[data-situations-works] ul')
  if (track) track.scrollTo = scrollTo
  bindSituations()
}

const buttons = (): HTMLButtonElement[] => [...document.querySelectorAll<HTMLButtonElement>('[data-situation] button')]
const visibleHint = (): string | undefined =>
  [...document.querySelectorAll<HTMLElement>('[data-situations-hint]')].find((hint) => !hint.hidden)?.dataset
    .situationsHint
const dimmed = (): string[] =>
  [...document.querySelectorAll<HTMLElement>('[data-situations-work][data-dimmed]')].map(
    (card) => card.dataset.situationsWork ?? '',
  )

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
  scrollIntoView.mockClear()
  scrollTo.mockClear()
})

describe('situationHint', () => {
  it('names the work that answers the chosen situation', () => {
    expect(situationHint({ work: 'buondy', workTitle: 'Buondy' }, 'Sotto si accende {work}')).toEqual({
      kind: 'match',
      text: 'Sotto si accende Buondy',
    })
  })

  it('falls back to the slug when the work has no title', () => {
    expect(situationHint({ work: 'buondy' }, 'Sotto si accende {work}')).toEqual({
      kind: 'match',
      text: 'Sotto si accende buondy',
    })
  })

  it('invites to write for a situation without a work, and keeps the default with no choice', () => {
    expect(situationHint({}, 'Sotto si accende {work}')).toEqual({ kind: 'empty' })
    expect(situationHint(null, 'Sotto si accende {work}')).toEqual({ kind: 'default' })
  })
})

describe('bindSituations', () => {
  it('starts with no choice and every work on', () => {
    renderPage(true)
    expect(buttons().map((button) => button.getAttribute('aria-pressed'))).toEqual(['false', 'false'])
    expect(visibleHint()).toBe('default')
    expect(dimmed()).toEqual([])
  })

  it('lights the chosen situation and its work, and dims the other works', () => {
    renderPage(true)
    buttons()[1]?.click()

    expect(buttons()[1]?.getAttribute('aria-pressed')).toBe('true')
    expect(document.querySelector('[data-situations]')?.hasAttribute('data-has-choice')).toBe(true)
    expect(visibleHint()).toBe('match')
    expect(document.querySelector('[data-situations-hint="match"]')?.textContent).toBe('Sotto si accende Buondy')
    expect(dimmed()).toEqual(['pmli'])
  })

  it('keeps every work on and invites to write for a situation without a work', () => {
    renderPage(true)
    buttons()[0]?.click()

    expect(visibleHint()).toBe('empty')
    expect(dimmed()).toEqual([])
    expect(scrollIntoView).not.toHaveBeenCalled()
  })

  it('goes back to no choice when the chosen situation is pressed again', () => {
    renderPage(true)
    buttons()[1]?.click()
    buttons()[1]?.click()

    expect(buttons()[1]?.getAttribute('aria-pressed')).toBe('false')
    expect(visibleHint()).toBe('default')
    expect(dimmed()).toEqual([])
  })

  it('binds each section once when the page load fires again', () => {
    renderPage(true)
    document.dispatchEvent(new Event('astro:page-load'))
    buttons()[1]?.click()

    expect(buttons()[1]?.getAttribute('aria-pressed')).toBe('true')
  })
})

describe('bindSituations scrolling', () => {
  it('on a phone scrolls the page to the works and the gallery to the lit work', () => {
    renderPage(false)
    buttons()[1]?.click()

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'smooth' }))
  })

  it('scrolls an out-of-view work card into view at 1440, at once with reduced motion', () => {
    renderPage(true, { reducedMotion: true })
    const card = document.querySelector<HTMLElement>('[data-situations-work="buondy"]')
    if (card) card.getBoundingClientRect = () => ({ top: 900, bottom: 1200 }) as DOMRect
    buttons()[1]?.click()

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'instant', block: 'nearest' })
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('lights the situation even on a page without the works section', () => {
    const situationsOnly = PAGE.slice(0, PAGE.indexOf('<section data-situations-works>')).replace(
      ' data-template="Sotto si accende {work}"',
      '',
    )
    renderPage(false, { html: situationsOnly })
    buttons()[1]?.click()

    expect(buttons()[1]?.getAttribute('aria-pressed')).toBe('true')
    expect(document.querySelector('[data-situations-hint="match"]')?.textContent).toBe('Buondy')
    expect(scrollIntoView).not.toHaveBeenCalled()
  })
})
