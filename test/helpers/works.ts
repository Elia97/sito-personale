import type { Work } from '@/lib/works'

export function fakeWork(id: string, data: Partial<Work['data']> = {}): Work {
  return {
    id,
    collection: 'works',
    data: {
      title: id.toUpperCase(),
      order: 0,
      draft: false,
      kind: 'Software',
      status: 'in uso',
      categories: ['software'],
      client: 'Client',
      role: 'Role',
      summary: `La frase di ${id}`,
      facts: { stack: ['Astro'] },
      ...data,
    },
  } as unknown as Work
}
