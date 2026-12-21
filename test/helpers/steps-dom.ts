import { vi } from 'vitest'

import { bindSteps } from '@/lib/motion/steps'

export const STEPS = `
  <div data-steps>
    <div data-steps-tablist role="tablist" aria-label="Passi">
      <button type="button" role="tab" id="t1" data-steps-tab aria-selected="true" tabindex="0">1</button>
      <button type="button" role="tab" id="t2" data-steps-tab aria-selected="false" tabindex="-1">2</button>
      <button type="button" role="tab" id="t3" data-steps-tab aria-selected="false" tabindex="-1">3</button>
    </div>
    <div data-steps-viewport>
      <div role="tabpanel" aria-labelledby="t1" data-steps-panel data-active>uno</div>
      <div role="tabpanel" aria-labelledby="t2" data-steps-panel>due</div>
      <div role="tabpanel" aria-labelledby="t3" data-steps-panel>tre</div>
    </div>
    <button type="button" data-steps-next>Avanti</button>
    <p data-steps-status data-template="Passo {current} di {total}">Passo 1 di 3</p>
  </div>`

export function renderSteps(html = STEPS): HTMLElement {
  document.body.innerHTML = html
  bindSteps()
  return document.querySelector<HTMLElement>('[data-steps]') as HTMLElement
}

export const part = (root: ParentNode, selector: string): HTMLElement => root.querySelector(selector) as HTMLElement

export const tabsOf = (root: ParentNode): HTMLElement[] => [...root.querySelectorAll<HTMLElement>('[data-steps-tab]')]

export const panelsOf = (root: ParentNode): HTMLElement[] => [
  ...root.querySelectorAll<HTMLElement>('[data-steps-panel]'),
]

export function selected(root: ParentNode): number {
  return tabsOf(root).findIndex((tab) => tab.getAttribute('aria-selected') === 'true')
}

export function touch(type: string, x: number, y: number, init: PointerEventInit = {}): PointerEvent {
  return new PointerEvent(type, { clientX: x, clientY: y, pointerType: 'touch', isPrimary: true, ...init })
}

export function swipe(root: ParentNode, dx: number, dy = 0, init: PointerEventInit = {}): void {
  const viewport = part(root, '[data-steps-viewport]')
  viewport.dispatchEvent(touch('pointerdown', 200, 300, init))
  viewport.dispatchEvent(touch('pointerup', 200 + dx, 300 + dy, init))
}

export function stubViewport(desktop: boolean): void {
  vi.stubGlobal('matchMedia', (media: string) => ({ media, matches: desktop }))
}
