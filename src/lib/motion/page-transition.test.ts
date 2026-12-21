// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { bindPageTransition, caseSourceFigure, onBeforePreparation, onBeforeSwap } from '@/lib/motion/page-transition'

const media = vi.hoisted(() => ({ reduced: false }))

vi.mock('@/lib/motion/media-queries', () => ({
  prefersReducedMotion: () => media.reduced,
}))

const MODE = 'data-page-transition'

function renderList(): { link: HTMLElement; figure: HTMLElement; closedLink: HTMLElement } {
  document.body.innerHTML = `
    <ul>
      <li data-work data-work-open>
        <div data-case-source id="open-figure"></div>
        <a href="/lavori/smoothie" data-case-link id="open-link"><span>Leggi il caso</span></a>
      </li>
      <li data-work>
        <div data-case-source></div>
        <a href="/lavori/pmli" data-case-link id="closed-link">Leggi il caso</a>
      </li>
    </ul>
    <a href="/lavori" id="nav-link">Lavori</a>`
  const figure = document.getElementById('open-figure') as HTMLElement
  placeAt(figure, 200)
  return {
    link: document.querySelector('#open-link span') as HTMLElement,
    figure,
    closedLink: document.getElementById('closed-link') as HTMLElement,
  }
}

function placeAt(element: HTMLElement, top: number): void {
  element.getBoundingClientRect = () => ({ top, bottom: top + 400 }) as DOMRect
}

function preparation(sourceElement?: Element): Event {
  return Object.assign(new Event('astro:before-preparation'), { sourceElement })
}

function swap(finished: Promise<void>): { event: Event; newDocument: Document } {
  const newDocument = document.implementation.createHTMLDocument('nuova')
  const event = Object.assign(new Event('astro:before-swap'), { newDocument, viewTransition: { finished } })
  return { event, newDocument }
}

beforeEach(() => {
  media.reduced = false
})

afterEach(() => {
  document.documentElement.removeAttribute(MODE)
  document.body.innerHTML = ''
})

describe('the figure the case starts from', () => {
  it('is the figure of the open work, when «Leggi il caso» is clicked and the figure is in view', () => {
    const { link, figure } = renderList()
    expect(caseSourceFigure(link)).toBe(figure)
  })

  it('is none from a closed work, from another link or from the history', () => {
    const { closedLink } = renderList()
    expect(caseSourceFigure(closedLink)).toBeNull()
    expect(caseSourceFigure(document.getElementById('nav-link') ?? undefined)).toBeNull()
    expect(caseSourceFigure(undefined)).toBeNull()
  })

  it('is none when the figure has scrolled out of view', () => {
    const { link, figure } = renderList()
    placeAt(figure, -600)
    expect(caseSourceFigure(link)).toBeNull()
  })
})

describe('the mode of the navigation', () => {
  it('names only the clicked figure and marks the new document as a case', () => {
    const { link, figure } = renderList()
    onBeforePreparation(preparation(link))
    expect(figure.style.getPropertyValue('view-transition-name')).toBe('case-figure')

    const { event, newDocument } = swap(new Promise(() => {}))
    onBeforeSwap(event)
    expect(newDocument.documentElement.getAttribute(MODE)).toBe('case')
  })

  it('drops the name left by a navigation that never swapped', () => {
    const { link, figure } = renderList()
    onBeforePreparation(preparation(link))
    onBeforePreparation(preparation(document.getElementById('nav-link') ?? undefined))
    expect(figure.style.getPropertyValue('view-transition-name')).toBe('')
  })

  it('raises the curtain on any other navigation, the history included', () => {
    renderList()
    onBeforePreparation(preparation(undefined))
    const { event, newDocument } = swap(new Promise(() => {}))
    onBeforeSwap(event)
    expect(newDocument.documentElement.getAttribute(MODE)).toBe('curtain')
  })

  it('leaves the new document alone with reduced motion', () => {
    media.reduced = true
    const { link, figure } = renderList()
    onBeforePreparation(preparation(link))
    const { event, newDocument } = swap(new Promise(() => {}))
    onBeforeSwap(event)
    expect(figure.style.getPropertyValue('view-transition-name')).toBe('')
    expect(newDocument.documentElement.hasAttribute(MODE)).toBe(false)
  })

  it('clears the mode when the transition finishes, unless a newer one has started', async () => {
    let finishFirst = (): void => {}
    let finishSecond = (): void => {}
    onBeforePreparation(preparation(undefined))
    onBeforeSwap(swap(new Promise<void>((resolve) => (finishFirst = resolve))).event)
    onBeforePreparation(preparation(undefined))
    onBeforeSwap(swap(new Promise<void>((resolve) => (finishSecond = resolve))).event)
    document.documentElement.setAttribute(MODE, 'curtain')

    finishFirst()
    await new Promise((resolve) => setTimeout(resolve))
    expect(document.documentElement.getAttribute(MODE)).toBe('curtain')

    finishSecond()
    await new Promise((resolve) => setTimeout(resolve))
    expect(document.documentElement.hasAttribute(MODE)).toBe(false)
  })
})

describe('the binding', () => {
  afterEach(() => {
    Reflect.deleteProperty(document, 'startViewTransition')
  })

  it('stays out of browsers without view transitions', () => {
    const listen = vi.spyOn(document, 'addEventListener')
    bindPageTransition()
    expect(listen).not.toHaveBeenCalled()
    listen.mockRestore()
  })

  it('adopts the sheet and listens to the router once', () => {
    Object.assign(document, { startViewTransition: () => ({}) })
    const listen = vi.spyOn(document, 'addEventListener')
    const sheets = document.adoptedStyleSheets.length
    bindPageTransition()
    bindPageTransition()
    expect(document.adoptedStyleSheets).toHaveLength(sheets + 1)
    expect(listen.mock.calls.map(([type]) => type)).toEqual(['astro:before-preparation', 'astro:before-swap'])
    listen.mockRestore()
  })

  it('leaves a swap alone when no navigation was prepared', () => {
    const { event, newDocument } = swap(new Promise(() => {}))
    onBeforeSwap(event)
    expect(newDocument.documentElement.hasAttribute(MODE)).toBe(false)
  })
})
