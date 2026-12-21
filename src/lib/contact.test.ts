import { describe, expect, it, vi } from 'vitest'

import { contactSchema } from '@/lib/contact'
import { DEFAULT_LOCALE } from '@/lib/site'

import { useTranslations } from '@/i18n/translate'

vi.mock('astro:config/client', () => import('@test/helpers/second-locale').then((m) => m.twoLocaleConfig))
vi.mock('@/i18n/ui', async (importOriginal) => {
  const { withSecondLocaleDictionary } = await import('@test/helpers/second-locale')
  return withSecondLocaleDictionary(await importOriginal())
})

const valid = {
  locale: DEFAULT_LOCALE,
  projectType: 'site',
  audience: 'agency',
  timing: 'quarter',
  message: 'Hello',
  email: 'ada@example.com',
  name: 'Ada',
  consent: true,
} as const

// [HARD] Parità con `required` del markup: il form è novalidate (contact-form.astro).
describe('required parity with the markup', () => {
  it('accepts a complete submission', () => {
    expect(contactSchema.safeParse(valid).success).toBe(true)
  })

  for (const field of ['projectType', 'email'] as const) {
    it(`rejects an empty ${field}`, () => {
      expect(contactSchema.safeParse({ ...valid, [field]: '' }).success).toBe(false)
    })
  }

  it('rejects a missing consent', () => {
    expect(contactSchema.safeParse({ ...valid, consent: false }).success).toBe(false)
  })

  it.each(['audience', 'timing', 'message', 'name'] as const)('accepts an empty %s', (field) => {
    expect(contactSchema.safeParse({ ...valid, [field]: '' }).success).toBe(true)
  })

  it('accepts a submission that leaves out every optional field', () => {
    const { audience: _a, timing: _t, message: _m, name: _n, ...required } = valid
    expect(contactSchema.safeParse(required).success).toBe(true)
  })
})

describe('le scelte del modulo', () => {
  it('rifiuta un tipo di lavoro fuori elenco con il messaggio del tipo', () => {
    const result = contactSchema.safeParse({ ...valid, projectType: 'blog' })

    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      useTranslations()('forms.error.projectTypeRequired'),
    ])
  })

  it.each(['audience', 'timing'] as const)('rifiuta un valore di %s che il modulo non offre', (field) => {
    const result = contactSchema.safeParse({ ...valid, [field]: 'other' })

    expect(result.error?.issues.map((issue) => issue.message)).toEqual([useTranslations()('forms.error.reload')])
  })
})

describe('la lingua del payload', () => {
  it('dà gli errori di campo nella lingua di chi scrive', () => {
    const result = contactSchema.safeParse({ ...valid, locale: 'en', email: '' })

    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      useTranslations('en')('forms.error.emailRequired'),
    ])
  })
})
