/** [HARD] `prefers-reduced-motion: reduce` disattiva TUTTE le animazioni: è la prima riga di
 *  ogni impostazione di animazione. */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return true
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// [HARD] 768px è il breakpoint `md` di Tailwind.
const DESKTOP_QUERY = '(min-width: 768px)'

// 1024px è il `lg` di Tailwind: lì header.astro mostra il menu e mobile-nav.astro nasconde il drawer.
const WIDE_QUERY = '(min-width: 1024px)'

function matches(query: string): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia(query).matches
}

function onQueryChange(media: string, listener: (matches: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const query = window.matchMedia(media)
  const handler = (event: MediaQueryListEvent): void => listener(event.matches)
  query.addEventListener('change', handler)
  return () => query.removeEventListener('change', handler)
}

export const isDesktopViewport = (): boolean => matches(DESKTOP_QUERY)

export const isWideViewport = (): boolean => matches(WIDE_QUERY)

export const onDesktopViewportChange = (listener: (isDesktop: boolean) => void): (() => void) =>
  onQueryChange(DESKTOP_QUERY, listener)

export const onWideViewportChange = (listener: (isWide: boolean) => void): (() => void) =>
  onQueryChange(WIDE_QUERY, listener)

export const hasFinePointer = (): boolean => matches('(hover: hover) and (pointer: fine)')
