// @vitest-environment happy-dom

import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { bindStack } from '@/lib/motion/stack'
import { WORK_CATEGORIES } from '@/lib/schemas/works'

const choice = (kind: string, pressed: boolean): string =>
  `<button type="button" data-stack-choose="${kind}" aria-pressed="${pressed}"><span>${kind}</span></button>`
const PAGE = `
  <section data-stack="software">
    ${choice('siti', false)}${choice('ecommerce', false)}${choice('software', true)}
    <p>Astro</p>
  </section>`

const root = (): HTMLElement => document.querySelector('[data-stack]') as HTMLElement
const pressed = (): (string | undefined)[] =>
  [...document.querySelectorAll<HTMLElement>('[aria-pressed="true"]')].map((button) => button.dataset.stackChoose)
const press = (selector: string): void => (document.querySelector(selector) as HTMLElement).click()

beforeEach(() => {
  document.body.innerHTML = PAGE
  bindStack()
})

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
})

describe('the stack', () => {
  it('lights the technologies of the chosen kind of work, one kind at a time', () => {
    press('[data-stack-choose="siti"] span')

    expect(root().dataset.stack).toBe('siti')
    expect(pressed()).toEqual(['siti'])
  })

  it('keeps the chosen kind when it is pressed again, or when the press lands elsewhere', () => {
    press('[data-stack-choose="ecommerce"]')
    press('[data-stack-choose="ecommerce"]')
    press('p')

    expect(root().dataset.stack).toBe('ecommerce')
    expect(pressed()).toEqual(['ecommerce'])
  })

  it('listens once on a cold load, where the page announces itself after the script', () => {
    document.dispatchEvent(new Event('astro:page-load'))
    press('[data-stack-choose="siti"]')

    expect(pressed()).toEqual(['siti'])
  })

  it('stops listening when the page is left, and starts again on the next one', () => {
    document.dispatchEvent(new Event('astro:before-swap'))
    press('[data-stack-choose="siti"]')
    expect(root().dataset.stack).toBe('software')

    document.dispatchEvent(new Event('astro:page-load'))
    press('[data-stack-choose="siti"]')
    expect(root().dataset.stack).toBe('siti')
  })

  it('does nothing on a page without the section', () => {
    document.dispatchEvent(new Event('astro:before-swap'))
    document.body.innerHTML = ''

    expect(() => document.dispatchEvent(new Event('astro:page-load'))).not.toThrow()
  })

  it.each(WORK_CATEGORIES)('has a rule in the sheet that turns off what %s does not use', (kind) => {
    const sheet = readFileSync('src/styles/stack.css', 'utf8')

    expect(sheet).toContain(`[data-stack="${kind}"] .stack-technology:not([data-lit-by~="${kind}"])`)
  })
})
