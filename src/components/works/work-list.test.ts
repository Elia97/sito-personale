import { renderToFragment } from '@test/container'
import { describe, expect, it } from 'vitest'

import type { Work } from '@/lib/works'

import WorkList from './work-list.astro'

function work(id: string, sites?: string[]): Work {
  return {
    id,
    collection: 'works',
    data: {
      title: id,
      client: `Per ${id}`,
      role: `Ruolo in ${id}`,
      kind: 'Software',
      status: 'in uso',
      categories: ['software'],
      summary: 'Frase',
      facts: { stack: ['Astro', 'Docker'] },
      ...(sites && { sites: { items: sites.map((name) => ({ name })) } }),
    },
  } as unknown as Work
}

async function rows(works: Work[]) {
  const document = await renderToFragment(WorkList, { props: { works } })
  return [...document.querySelectorAll('[data-work]')]
}

describe('work-list.astro', () => {
  it('says who each work is for and the role, outside the panel a closed row hides', async () => {
    const [, closed] = await rows([work('primo'), work('secondo')])
    const credit = closed?.querySelector('[data-work-credit]')

    expect(closed?.hasAttribute('data-work-open')).toBe(false)
    expect(credit?.textContent).toContain('Per secondo')
    expect(credit?.textContent).toContain('Ruolo in secondo')
    expect(credit?.closest('[id$="-panel"]')).toBeNull()
  })

  it('names the sites only of a work that gathers some, each name kept on one line', async () => {
    const [agency, single] = await rows([work('agenzia', ['Uno', 'Due parole']), work('singolo')])

    expect(agency?.querySelector('[data-work-sites]')?.textContent?.trim()).toBe('Uno · Due\u00a0parole')
    expect(single?.querySelector('[data-work-sites]')).toBeNull()
  })

  it('lists the technologies as a named list, hidden until the row opens', async () => {
    const [row] = await rows([work('primo')])
    const stack = row?.querySelector('[data-work-stack]')

    expect([...(stack?.querySelectorAll('li') ?? [])].map((item) => item.textContent?.trim())).toEqual([
      'Astro',
      'Docker',
    ])
    expect(stack?.getAttribute('aria-label')).toBe('Tecnologie')
    expect(stack?.classList.contains('hidden')).toBe(true)
  })
})
