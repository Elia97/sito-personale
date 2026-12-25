import { type CollectionEntry, getCollection } from 'astro:content'

import { WORK_CATEGORIES, type WorkCategory } from '@/lib/schemas/works'
import type { ListEntry } from '@/lib/seo/json-ld'

import { localizedHref } from '@/i18n/href'
import { useTranslations } from '@/i18n/translate'

export type Work = CollectionEntry<'works'>
export type WorkSites = NonNullable<Work['data']['sites']>
export type WorkSite = WorkSites['items'][number]

export function publishedWorks(entries: readonly Work[]): Work[] {
  return entries.filter((entry) => !entry.data.draft).toSorted((a, b) => a.data.order - b.data.order)
}

const MAX_WORKS_WITHOUT_FILTERS = 3

export function workFilters(works: readonly Work[]): WorkCategory[] {
  if (works.length <= MAX_WORKS_WITHOUT_FILTERS) return []
  return WORK_CATEGORIES.filter((category) => works.some((work) => work.data.categories.includes(category)))
}

export async function getWorks(): Promise<Work[]> {
  return publishedWorks(await getCollection('works'))
}

export function workBreadcrumb(work: Work, locale: string | undefined): ListEntry[] {
  const t = useTranslations(locale)
  return [
    { name: t('nav.home'), url: localizedHref(locale, '/') },
    { name: t('page.lavori.title'), url: localizedHref(locale, '/lavori') },
    { name: work.data.title, url: localizedHref(locale, `/lavori/${work.id}`) },
  ]
}

export function siteNames(work: Work): string | undefined {
  return work.data.sites?.items.map((site) => site.name.replaceAll(' ', '\u00a0')).join(' · ')
}

export function siteHost(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '')
}

export function pickWorks(works: readonly Work[], slugs: readonly string[]): Work[] {
  return slugs.map((slug) => {
    const found = works.find((work) => work.id === slug)
    if (!found) throw new Error(`Il lavoro «${slug}» non c’è fra i lavori pubblicati`)
    return found
  })
}
