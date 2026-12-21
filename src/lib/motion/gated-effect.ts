import { onDesktopViewportChange } from './media-queries'

const PREFERENCE_QUERIES = ['(prefers-reduced-motion: reduce)', '(hover: hover) and (pointer: fine)']

interface GatedEffect {
  setup: () => void
  cleanup: () => void
}

export function gatedEffect(isEnabled: () => boolean, start: () => () => void): GatedEffect {
  let lifetime: AbortController | null = null
  let stopEffect: (() => void) | null = null

  const stop = (): void => {
    stopEffect?.()
    stopEffect = null
  }
  const sync = (): void => {
    if (isEnabled()) stopEffect ??= start()
    else stop()
  }

  return {
    setup: () => {
      if (lifetime) return
      lifetime = new AbortController()
      const { signal } = lifetime
      for (const query of PREFERENCE_QUERIES) window.matchMedia(query).addEventListener('change', sync, { signal })
      signal.addEventListener('abort', onDesktopViewportChange(sync))
      sync()
    },
    cleanup: () => {
      lifetime?.abort()
      lifetime = null
      stop()
    },
  }
}
