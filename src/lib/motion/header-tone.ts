import { createMotionBinding } from './binding'

// Accoppiato al markup: una sezione scura conta solo se è un `section` o `footer` con `bg-ink`.
const INK_SECTIONS = 'section.bg-ink, footer.bg-ink'

function followSections(header: HTMLElement, signal: AbortSignal): void {
  const sections = document.querySelectorAll(INK_SECTIONS)
  let observer: IntersectionObserver | null = null

  const observe = (): void => {
    observer?.disconnect()
    const middle = Math.round(header.offsetHeight / 2)
    const under = new Set<Element>()
    observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) under.add(target)
          else under.delete(target)
        }
        header.classList.toggle('dark', under.size > 0)
      },
      { rootMargin: `-${middle}px 0px -${Math.max(0, window.innerHeight - middle - 1)}px 0px` },
    )
    for (const section of sections) observer.observe(section)
  }

  observe()
  window.addEventListener('resize', observe, { signal })
  signal.addEventListener('abort', () => observer?.disconnect())
}

let controller: AbortController | null = null

function setupHeaderTone(): void {
  cleanupHeaderTone()
  const header = document.querySelector<HTMLElement>('[data-header-tone]')
  if (!header) return
  controller = new AbortController()
  followSections(header, controller.signal)
}

function cleanupHeaderTone(): void {
  controller?.abort()
  controller = null
}

export const bindHeaderTone = createMotionBinding(setupHeaderTone, cleanupHeaderTone)
