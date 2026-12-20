import { describe, expect, it } from 'vitest'

import { formatAddress, postalAddressFields } from '@/lib/company'

const FULL = {
  streetAddress: 'Via Roma 1',
  postalCode: '31058',
  addressLocality: 'Susegana',
  addressRegion: 'TV',
  addressCountry: 'IT',
}
const CITY_ONLY = { ...FULL, streetAddress: null, postalCode: null }

describe('formatAddress', () => {
  it('scrive via, CAP, città e provincia in una riga', () => {
    expect(formatAddress(FULL)).toBe('Via Roma 1, 31058 Susegana (TV)')
  })

  it('senza via e CAP lascia città e provincia, senza separatori a vuoto', () => {
    expect(formatAddress(CITY_ONLY)).toBe('Susegana (TV)')
  })
})

describe('postalAddressFields', () => {
  it('toglie i campi nulli e tiene gli altri', () => {
    expect(postalAddressFields(CITY_ONLY)).toEqual({
      addressLocality: 'Susegana',
      addressRegion: 'TV',
      addressCountry: 'IT',
    })
  })
})
