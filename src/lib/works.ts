import { type CollectionEntry, getCollection } from 'astro:content'

import { WORK_CATEGORIES, type WorkCategory } from '@/lib/schemas/works'

export type Work = CollectionEntry<'works'>
export type WorkSites = NonNullable<Work['data']['sites']>
export type WorkSite = WorkSites['items'][number]

export function publishedWorks(entries: readonly Work[]): Work[] {
  return entries.filter((entry) => !entry.data.draft).toSorted((a, b) => a.data.order - b.data.order)
}

export function workFilters(works: readonly Work[]): WorkCategory[] {
  return WORK_CATEGORIES.filter((category) => works.some((work) => work.data.categories.includes(category)))
}

export async function getWorks(): Promise<Work[]> {
  return publishedWorks(await getCollection('works'))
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
