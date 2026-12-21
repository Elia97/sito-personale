import { describe, expect, it } from 'vitest'

import { sideAt, stageVars } from '@/lib/motion/terms-stage'

describe('stageVars', () => {
  it('shows the front lit by the spotlight at the start, and the back in the work light at the end', () => {
    expect(stageVars({ progress: 0, x: 0, y: 0 })).toMatchObject({ a: -13, b: 0 })
    expect(stageVars({ progress: 1, x: 0, y: 0 })).toMatchObject({ a: 191, b: 1 })
  })

  it('dims the set and narrows its shadow when it is seen from the edge', () => {
    const front = stageVars({ progress: 0, x: 0, y: 0 })
    const edge = stageVars({ progress: 0.37, x: 0, y: 0 })
    expect(edge.dim).toBeGreaterThan(front.dim as number)
    expect(edge.foot).toBeLessThan(front.foot as number)
  })
})

describe('sideAt', () => {
  it('changes side halfway through the turn', () => {
    expect([0, 0.36, 0.38, 1].map(sideAt)).toEqual(['front', 'front', 'back', 'back'])
  })
})
