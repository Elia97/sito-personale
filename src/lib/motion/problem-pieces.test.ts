import { describe, expect, it } from 'vitest'

import { piecesOf } from '@/lib/motion/problem-pieces'
import { PROBLEM_DRAWINGS } from '@/lib/schemas/companies/problems'

describe('piecesOf', () => {
  it.each(['mucchio', ...PROBLEM_DRAWINGS] as const)('%s uses the same fourteen pieces', (layout) => {
    expect(piecesOf(layout)).toHaveLength(14)
  })

  it.each(['sito', 'negozio', 'gestionale'] as const)('%s fills the whole board with its first piece', (layout) => {
    expect(piecesOf(layout)[0]).toMatchObject({ '--x': '0.00%', '--y': '0.00%', '--w': '100.00%', '--h': '100.00%' })
  })

  it('puts every piece straight in a drawing that is a screen', () => {
    for (const piece of piecesOf('sito')) expect(piece['--r']).toBe('0deg')
  })
})
