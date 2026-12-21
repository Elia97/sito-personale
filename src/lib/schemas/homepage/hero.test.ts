import { describe, expect, it } from 'vitest'

import { homepageCollectionSchema } from '@/lib/schemas/homepage'
import { heroSectionSchema } from '@/lib/schemas/homepage/hero'

const hero = {
  section: 'hero',
  title: 'Titolo',
  buttons: [{ label: 'Azione', url: '/contatti' }],
  scene: [{ work: 'smoothie-communicate', label: 'Cinque siti' }, { work: 'pmli' }, { work: 'buondy' }],
}

describe('heroSectionSchema', () => {
  it('accepts a well-formed section', () => {
    expect(heroSectionSchema().safeParse(hero).success).toBe(true)
  })

  it('wants exactly three works in the scene', () => {
    expect(heroSectionSchema().safeParse({ ...hero, scene: hero.scene.slice(0, 2) }).success).toBe(false)
  })

  it('rejects a work that is not a slug', () => {
    const scene = [{ work: 'Smoothie Communicate' }, { work: 'pmli' }, { work: 'buondy' }]
    expect(heroSectionSchema().safeParse({ ...hero, scene }).success).toBe(false)
  })

  it('rejects an unknown key instead of stripping it', () => {
    const result = heroSectionSchema().safeParse({ ...hero, subtitile: 'typo' })
    expect(result.success).toBe(false)
  })

  it('rejects an unknown key inside a nested cta', () => {
    const result = heroSectionSchema().safeParse({
      ...hero,
      buttons: [{ label: 'Azione', url: '/contatti', target: '_blank' }],
    })
    expect(result.success).toBe(false)
  })

  it('labels every editable field for the content panel', () => {
    const { shape } = heroSectionSchema()
    const labels = Object.entries(shape)
      .filter(([key]) => key !== 'section')
      .map(([key, field]) => [key, field.meta()?.label])
    expect(labels).toEqual([
      ['eyebrow', 'Occhiello'],
      ['title', 'Titolo'],
      ['subtitle', 'Sottotitolo'],
      ['buttons', 'Pulsanti'],
      ['scene', 'I lavori sospesi'],
    ])
  })
})

describe('homepageCollectionSchema', () => {
  it('carries the strictness through the discriminated union', () => {
    expect(homepageCollectionSchema().safeParse(hero).success).toBe(true)
    expect(homepageCollectionSchema().safeParse({ ...hero, subtitile: 'typo' }).success).toBe(false)
  })
})
