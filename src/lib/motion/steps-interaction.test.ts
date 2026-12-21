// @vitest-environment happy-dom

import { part, renderSteps, STEPS, selected, stubViewport, swipe, touch } from '@test/helpers/steps-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { bindSteps } from '@/lib/motion/steps'

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
})

describe('bindSteps — next button', () => {
  it('moves one step forward and keeps the focus where it is', () => {
    const root = renderSteps()
    const next = part(root, '[data-steps-next]')
    next.focus()

    next.click()

    expect(selected(root)).toBe(1)
    expect(document.activeElement).toBe(next)
  })

  it('hands the focus to the selected tab when it disappears on the last step', () => {
    const root = renderSteps()
    const next = part(root, '[data-steps-next]')
    next.focus()

    next.click()
    next.click()

    expect(next.hidden).toBe(true)
    expect(document.activeElement).toBe(part(root, '#t3'))
  })
})

describe('bindSteps — swipe', () => {
  it('goes to the next step on a swipe to the left and back on a swipe to the right', () => {
    stubViewport(false)
    const root = renderSteps()

    swipe(root, -60)
    expect(selected(root)).toBe(1)

    swipe(root, 60)
    expect(selected(root)).toBe(0)
  })

  it('does not go around the ends', () => {
    stubViewport(false)
    const root = renderSteps()

    swipe(root, 60)

    expect(selected(root)).toBe(0)
  })

  it('ignores short, mostly vertical, mouse and secondary gestures', () => {
    stubViewport(false)
    const root = renderSteps()

    swipe(root, -30)
    swipe(root, -50, 80)
    swipe(root, -60, 0, { pointerType: 'mouse' })
    swipe(root, -60, 0, { isPrimary: false })

    expect(selected(root)).toBe(0)
  })

  it('ignores a gesture the browser took over', () => {
    stubViewport(false)
    const root = renderSteps()
    const viewport = part(root, '[data-steps-viewport]')

    viewport.dispatchEvent(touch('pointerdown', 200, 300))
    viewport.dispatchEvent(touch('pointercancel', 200, 300))
    viewport.dispatchEvent(touch('pointerup', 100, 300))

    expect(selected(root)).toBe(0)
  })

  it('does nothing on desktop, where every step shows', () => {
    stubViewport(true)
    const root = renderSteps()

    swipe(root, -60)

    expect(selected(root)).toBe(0)
  })
})

describe('bindSteps — the binding', () => {
  it('lets the page scroll vertically over the steps', () => {
    const root = renderSteps()

    expect(part(root, '[data-steps-viewport]').style.touchAction).toBe('pan-y')
  })

  it('keeps each list independent', () => {
    document.body.innerHTML = STEPS + STEPS.replaceAll('id="t', 'id="u')
    bindSteps()
    const [first, second] = [...document.querySelectorAll<HTMLElement>('[data-steps]')] as [HTMLElement, HTMLElement]

    part(second, '#u3').click()

    expect(selected(first)).toBe(0)
    expect(selected(second)).toBe(2)
  })

  it('binds a list once, however many times the page loads', () => {
    const root = renderSteps()
    document.dispatchEvent(new Event('astro:page-load'))

    part(root, '[data-steps-next]').click()

    expect(selected(root)).toBe(1)
  })

  it('works with only tabs and steps', () => {
    document.body.innerHTML = `
      <div data-steps>
        <button type="button" role="tab" id="a" data-steps-tab aria-selected="true">1</button>
        <button type="button" role="tab" id="b" data-steps-tab aria-selected="false">2</button>
        <div data-steps-panel></div><div data-steps-panel></div>
      </div>`
    bindSteps()

    part(document, '#b').click()

    expect(selected(document)).toBe(1)
  })

  it('leaves a list without tabs alone', () => {
    document.body.innerHTML = '<div data-steps><div data-steps-panel></div></div>'

    bindSteps()

    expect(part(document, '[data-steps]').hasAttribute('data-steps-ready')).toBe(false)
  })

  it('lets go of the list before the page swaps', () => {
    const root = renderSteps()
    const viewport = part(root, '[data-steps-viewport]')

    document.dispatchEvent(new Event('astro:before-swap'))
    part(root, '#t2').click()

    expect(selected(root)).toBe(0)
    expect(viewport.style.touchAction).toBe('')
    expect(root.hasAttribute('data-steps-ready')).toBe(false)
  })
})
