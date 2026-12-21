import { createMotionBinding } from './binding'
import { prefersReducedMotion } from './media-queries'

export function nearestSiteIndex(offsets: readonly number[], scrollLeft: number, maxScroll: number): number {
  if (offsets.length === 0) return 0
  if (scrollLeft >= maxScroll - 1) return offsets.length - 1
  const distances = offsets.map((offset) => Math.abs(offset - scrollLeft))
  return distances.indexOf(Math.min(...distances))
}

const cleanups: Array<() => void> = []

function markActive(dots: readonly HTMLElement[], active: number): void {
  for (const [index, dot] of dots.entries()) dot.toggleAttribute('data-active', index === active)
}

function followGallery(gallery: HTMLElement): void {
  const track = gallery.querySelector<HTMLElement>('[data-site-gallery-track]')
  const dots = [...gallery.querySelectorAll<HTMLElement>('[data-site-gallery-dot]')]
  const items = [...(track?.children ?? [])].filter((child): child is HTMLElement => child instanceof HTMLElement)
  const [first] = items
  if (!track || !first || dots.length === 0 || gallery.dataset.siteGalleryReady !== undefined) return
  gallery.dataset.siteGalleryReady = ''

  let current = -1
  let frame = 0
  const sync = (): void => {
    frame = 0
    const offsets = items.map((item) => item.offsetLeft - first.offsetLeft)
    const next = nearestSiteIndex(offsets, track.scrollLeft, track.scrollWidth - track.clientWidth)
    if (next === current) return
    current = next
    markActive(dots, next)
  }
  const onScroll = (): void => {
    if (frame === 0) frame = requestAnimationFrame(sync)
  }
  const onFocusIn = (event: FocusEvent): void => {
    const item = items.find((candidate) => event.target instanceof Node && candidate.contains(event.target))
    if (!item || track.scrollWidth <= track.clientWidth) return
    const left = item.offsetLeft - first.offsetLeft
    track.scrollTo({ left, behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
  }

  track.addEventListener('scroll', onScroll, { passive: true })
  track.addEventListener('focusin', onFocusIn)
  sync()
  cleanups.push(() => {
    track.removeEventListener('scroll', onScroll)
    track.removeEventListener('focusin', onFocusIn)
    if (frame !== 0) cancelAnimationFrame(frame)
    delete gallery.dataset.siteGalleryReady
  })
}

function setupSiteGalleries(): void {
  for (const gallery of document.querySelectorAll<HTMLElement>('[data-site-gallery]')) followGallery(gallery)
}

function cleanupSiteGalleries(): void {
  for (const cleanup of cleanups.splice(0)) cleanup()
}

export const bindSiteGalleries = createMotionBinding(setupSiteGalleries, cleanupSiteGalleries)
