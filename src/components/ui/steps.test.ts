import { renderToFragment } from '@test/container'
import { describe, expect, it } from 'vitest'

import Steps from './steps.astro'

const items = [
  { title: 'Mi scrivi', text: 'Uno' },
  { title: 'Stimo', text: 'Due' },
  { title: 'Consegno', text: 'Tre' },
]

describe('steps.astro', () => {
  it('renders the first step selected before any script runs', async () => {
    const document = await renderToFragment(Steps, { props: { id: 'home-steps', items } })

    const tabs = [...document.querySelectorAll('[role="tab"]')]
    expect(tabs.map((tab) => tab.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false'])
    expect(tabs.map((tab) => tab.getAttribute('tabindex'))).toEqual(['0', '-1', '-1'])
    expect(document.querySelectorAll('[data-steps-panel][data-active]')).toHaveLength(1)
    expect(document.querySelector('[data-steps-status]')?.textContent?.trim()).toBe('Passo 1 di 3')
  })

  it('names every panel after its tab', async () => {
    const document = await renderToFragment(Steps, { props: { id: 'home-steps', items } })

    for (const panel of document.querySelectorAll('[role="tabpanel"]')) {
      const tab = document.getElementById(panel.getAttribute('aria-labelledby') ?? '')
      expect(tab?.getAttribute('role')).toBe('tab')
    }
  })
})
