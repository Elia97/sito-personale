import { COMPANY, postalAddressFields } from '@/lib/company'
import { SITE } from '@/lib/site'

function absoluteUrl(path: string): string {
  return new URL(path, SITE.url).href
}

export interface ListEntry {
  name: string
  url: string
}

function identityFields() {
  return {
    name: COMPANY.legalName,
    url: SITE.url,
    ...(COMPANY.phone ? { telephone: COMPANY.phone } : {}),
    email: COMPANY.email,
    address: { '@type': 'PostalAddress', ...postalAddressFields(COMPANY.address) },
    vatID: COMPANY.vatNumber,
    ...(SITE.social.length > 0 ? { sameAs: SITE.social.map(({ href }) => href) } : {}),
  }
}

function companyFields() {
  return {
    ...identityFields(),
    ...(COMPANY.logo ? { logo: absoluteUrl(COMPANY.logo) } : {}),
  }
}

function personId(): string {
  return `${SITE.url}/#person`
}

function personReference() {
  return { '@type': 'Person', '@id': personId(), name: COMPANY.legalName }
}

export function buildPerson() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId(),
    ...identityFields(),
    jobTitle: COMPANY.jobTitle,
  }
}

/** @public */
export function buildOrganization() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    ...companyFields(),
  }
}

interface LocalBusinessEntry {
  openingHours?: readonly string[] | undefined
  geo?: { latitude: number; longitude: number } | undefined
}

/** @public */
export function buildLocalBusiness({ openingHours, geo }: LocalBusinessEntry = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    ...companyFields(),
    ...(openingHours ? { openingHours } : {}),
    ...(geo ? { geo: { '@type': 'GeoCoordinates', ...geo } } : {}),
  }
}

export function buildWebSite() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: SITE.url,
    publisher: personReference(),
  }
}

interface ArticleEntry {
  headline: string
  description: string
  url: string
  datePublished: string
  image?: string | undefined
}

/** schema.org Article — uno per URL di dettaglio, accanto al suo BreadcrumbList. @public */
export function buildArticle({ headline, description, url, datePublished, image }: ArticleEntry) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    mainEntityOfPage: absoluteUrl(url),
    datePublished,
    ...(image ? { image: absoluteUrl(image) } : {}),
    author: personReference(),
    publisher: personReference(),
  }
}

/** @public */
export function buildFaqPage(entries: readonly { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entries.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  }
}

/** schema.org BreadcrumbList — passa il percorso in ordine, la home per prima. */
export function buildBreadcrumbList(items: ListEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  }
}

export function buildItemList(items: ListEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.url),
    })),
  }
}
