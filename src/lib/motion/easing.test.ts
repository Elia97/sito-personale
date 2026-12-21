import { describe, expect, it } from 'vitest'

import { clamp01, frameEase, smoothstep } from '@/lib/motion/easing'

describe('smoothstep', () => {
  it('starts and ends flat, and never leaves the unit range', () => {
    expect([-1, 0, 0.5, 1, 2].map(smoothstep)).toEqual([0, 0, 0.5, 1, 1])
  })
})

describe('clamp01', () => {
  it('keeps a value inside the unit range', () => {
    expect([-0.2, 0.3, 1.4].map(clamp01)).toEqual([0, 0.3, 1])
  })
})

describe('frameEase', () => {
  it('covers the same distance at 60 and at 120 frames per second', () => {
    const at60 = frameEase(0.2, 1000 / 60)
    const at120 = frameEase(0.2, 1000 / 120)
    expect(at60).toBeCloseTo(0.2)
    expect(1 - (1 - at120) ** 2).toBeCloseTo(at60)
  })
})
