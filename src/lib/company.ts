interface CompanyAddress {
  streetAddress: string | null
  postalCode: string | null
  addressLocality: string
  addressRegion: string
  addressCountry: string
}

export const COMPANY = {
  legalName: 'Elia Zarantonello',
  jobTitle: 'Sviluppatore web',
  // E.164 senza spazi: un URI tel: non li ammette (RFC 3966).
  phone: null as string | null,
  phoneDisplay: null as string | null,
  email: 'email@eliazarantonello.dev',
  address: {
    streetAddress: null,
    postalCode: null,
    addressLocality: 'Susegana',
    addressRegion: 'TV',
    addressCountry: 'IT',
  } as CompanyAddress,
  vatNumber: '05606550266',
  logo: null as string | null,
} as const

export function formatAddress({ streetAddress, postalCode, addressLocality, addressRegion }: CompanyAddress): string {
  const locality = [postalCode, addressLocality].filter(Boolean).join(' ')
  return [streetAddress, `${locality} (${addressRegion})`].filter(Boolean).join(', ')
}

export function postalAddressFields(address: CompanyAddress): Record<string, string> {
  return Object.fromEntries(Object.entries(address).filter(([, value]) => value !== null)) as Record<string, string>
}
