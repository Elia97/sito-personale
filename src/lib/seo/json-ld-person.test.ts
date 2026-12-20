import { describe, expect, it } from 'vitest'

import { COMPANY } from '@/lib/company'
import { buildPerson } from '@/lib/seo/json-ld'
import { SITE } from '@/lib/site'

describe('buildPerson', () => {
  it('describes the person behind the site, with a stable @id', () => {
    expect(buildPerson()).toMatchObject({
      '@type': 'Person',
      '@id': `${SITE.url}/#person`,
      name: COMPANY.legalName,
      jobTitle: COMPANY.jobTitle,
      url: SITE.url,
      email: COMPANY.email,
      vatID: COMPANY.vatNumber,
      address: { '@type': 'PostalAddress', addressLocality: COMPANY.address.addressLocality },
    })
  })

  it('porta i profili di SITE.social come sameAs e il telefono solo se pubblicato', () => {
    const person = buildPerson()

    expect(person.sameAs).toEqual(SITE.social.map(({ href }) => href))
    expect('telephone' in person).toBe(COMPANY.phone !== null)
  })
})
