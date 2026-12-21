// @vitest-environment happy-dom

import { panelsOf, part, renderSteps, STEPS, selected, tabsOf } from '@test/helpers/steps-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { nextStepIndex } from '@/lib/motion/steps'

describe('nextStepIndex', () => {
  it('moves one step forward or back', () => {
    expect(nextStepIndex(1, 4, 'next', false)).toBe(2)
    expect(nextStepIndex(1, 4, 'prev', false)).toBe(0)
  })

  it('stops at the ends without wrapping', () => {
    expect(nextStepIndex(3, 4, 'next', false)).toBe(3)
    expect(nextStepIndex(0, 4, 'prev', false)).toBe(0)
  })

  it('goes around the ends when wrapping', () => {
    expect(nextStepIndex(3, 4, 'next', true)).toBe(0)
    expect(nextStepIndex(0, 4, 'prev', true)).toBe(3)
  })

  it('jumps to the first and the last step', () => {
    expect(nextStepIndex(2, 4, 'first', false)).toBe(0)
    expect(nextStepIndex(1, 4, 'last', true)).toBe(3)
  })

  it('stays on zero without steps', () => {
    expect(nextStepIndex(0, 0, 'last', true)).toBe(0)
  })
})

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
})

describe('bindSteps — selection', () => {
  it('marks the selected tab and step, and leaves the others', () => {
    const root = renderSteps()

    part(root, '#t2').click()

    expect(tabsOf(root).map((tab) => [tab.getAttribute('aria-selected'), tab.tabIndex])).toEqual([
      ['false', -1],
      ['true', 0],
      ['false', -1],
    ])
    expect(tabsOf(root).map((tab) => tab.hasAttribute('data-active'))).toEqual([false, true, false])
    expect(panelsOf(root).map((panel) => panel.hasAttribute('data-active'))).toEqual([false, true, false])
  })

  it('never hides a step: the layout decides what shows', () => {
    const root = renderSteps()

    part(root, '#t3').click()

    expect(panelsOf(root).some((panel) => panel.hidden)).toBe(false)
  })

  it('writes the position into the status', () => {
    const root = renderSteps()

    part(root, '#t2').click()

    expect(part(root, '[data-steps-status]').textContent).toBe('Passo 2 di 3')
  })

  it('hides the next button on the last step only', () => {
    const root = renderSteps()
    const next = part(root, '[data-steps-next]')

    part(root, '#t3').click()
    expect(next.hidden).toBe(true)

    part(root, '#t1').click()
    expect(next.hidden).toBe(false)
  })
})

describe('bindSteps — initial state', () => {
  it('starts from the step the markup selected', () => {
    const root = renderSteps(
      STEPS.replace('aria-selected="true"', '').replace('id="t2" ', 'id="t2" aria-selected="true" '),
    )

    expect(selected(root)).toBe(1)
    expect(part(root, '[data-steps-status]').textContent).toBe('Passo 2 di 3')
  })

  it('dice «adesso» solo sul passo in cui si è, e il passo semplice sugli altri', () => {
    const root = renderSteps(
      STEPS.replace(
        'data-template="Passo {current} di {total}"',
        'data-template="Passo {current} di {total}" data-template-now="Adesso · passo {current} di {total}" data-now="0"',
      ),
    )
    const status = part(root, '[data-steps-status]')

    expect(status.textContent).toBe('Adesso · passo 1 di 3')
    part(root, '#t2').click()
    expect(status.textContent).toBe('Passo 2 di 3')
    part(root, '#t1').click()
    expect(status.textContent).toBe('Adesso · passo 1 di 3')
  })

  it('leaves a status without a template as the markup wrote it', () => {
    const root = renderSteps(STEPS.replace(' data-template="Passo {current} di {total}"', ''))

    part(root, '#t2').click()

    expect(part(root, '[data-steps-status]').textContent).toBe('Passo 1 di 3')
  })
})

describe('bindSteps — keyboard', () => {
  const press = (key: string): KeyboardEvent => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
    document.activeElement?.dispatchEvent(event)
    return event
  }

  it('selects and focuses the next tab, going around at the end', () => {
    const root = renderSteps()
    part(root, '#t3').click()
    part(root, '#t3').focus()

    const event = press('ArrowRight')

    expect(event.defaultPrevented).toBe(true)
    expect(selected(root)).toBe(0)
    expect(document.activeElement).toBe(part(root, '#t1'))
  })

  it('goes back with the left arrow and jumps with Home and End', () => {
    const root = renderSteps()
    part(root, '#t1').focus()

    press('ArrowLeft')
    expect(selected(root)).toBe(2)

    press('Home')
    expect(selected(root)).toBe(0)

    press('End')
    expect(document.activeElement).toBe(part(root, '#t3'))
  })

  it('lets other keys through', () => {
    const root = renderSteps()
    part(root, '#t1').focus()

    const event = press('Tab')

    expect(event.defaultPrevented).toBe(false)
    expect(selected(root)).toBe(0)
  })
})
