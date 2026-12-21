import { vi } from 'vitest'

interface MediaState {
  reduced: boolean
  fine: boolean
  desktop: boolean
}

export interface MotionEnv {
  media: MediaState
  setMedia: (changes: Partial<MediaState>) => void
  runFrames: (count?: number, stepMs?: number) => void
  pendingFrames: () => number
  cancelled: () => number
  intersect: (target: Element, isIntersecting: boolean) => void
  observed: () => Element[]
  disconnected: () => number
  resize: (target: Element) => void
}

type MediaListener = (event: { matches: boolean }) => void

function mediaKey(query: string): keyof MediaState {
  if (query.includes('reduce')) return 'reduced'
  if (query.includes('pointer')) return 'fine'
  return 'desktop'
}

function stubMedia(media: MediaState): Pick<MotionEnv, 'setMedia'> {
  const listeners: Array<{ query: string; signal: AbortSignal | undefined; listener: MediaListener }> = []
  vi.stubGlobal('matchMedia', (query: string) => ({
    media: query,
    get matches() {
      return media[mediaKey(query)]
    },
    addEventListener: (_: string, listener: MediaListener, options?: { signal?: AbortSignal }) => {
      listeners.push({ query, signal: options?.signal, listener })
    },
    removeEventListener: (_: string, listener: MediaListener) => {
      const index = listeners.findIndex((entry) => entry.listener === listener)
      if (index >= 0) listeners.splice(index, 1)
    },
  }))
  return {
    setMedia: (changes) => {
      Object.assign(media, changes)
      for (const { query, signal, listener } of [...listeners]) {
        if (!signal?.aborted) listener({ matches: media[mediaKey(query)] })
      }
    },
  }
}

function stubFrames(): Pick<MotionEnv, 'runFrames' | 'pendingFrames' | 'cancelled'> {
  let frames = new Map<number, FrameRequestCallback>()
  let nextId = 1
  let now = 0
  let cancelled = 0
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(nextId, callback)
    nextId += 1
    return nextId - 1
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    if (frames.delete(id)) cancelled += 1
  })
  return {
    runFrames: (count = 1, stepMs = 16) => {
      for (let run = 0; run < count; run += 1) {
        now += stepMs
        const due = frames
        frames = new Map()
        for (const callback of due.values()) callback(now)
      }
    },
    pendingFrames: () => frames.size,
    cancelled: () => cancelled,
  }
}

function stubObservers(): Pick<MotionEnv, 'intersect' | 'observed' | 'disconnected'> {
  const observers: Array<{ callback: IntersectionObserverCallback; targets: Element[] }> = []
  let disconnected = 0
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      private readonly self: { callback: IntersectionObserverCallback; targets: Element[] }
      constructor(callback: IntersectionObserverCallback) {
        this.self = { callback, targets: [] }
        observers.push(this.self)
      }
      observe(target: Element): void {
        this.self.targets.push(target)
      }
      disconnect(): void {
        disconnected += 1
      }
    },
  )
  return {
    intersect: (target, isIntersecting) => {
      for (const observer of observers.filter((entry) => entry.targets.includes(target))) {
        observer.callback([{ target, isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver)
      }
    },
    observed: () => observers.flatMap((entry) => entry.targets),
    disconnected: () => disconnected,
  }
}

function stubResizes(): Pick<MotionEnv, 'resize'> {
  const observers = new Set<{ callback: () => void; target: Element | null }>()
  vi.stubGlobal(
    'ResizeObserver',
    class {
      private readonly self: { callback: () => void; target: Element | null }
      constructor(callback: () => void) {
        this.self = { callback, target: null }
        observers.add(this.self)
      }
      observe(target: Element): void {
        this.self.target = target
      }
      disconnect(): void {
        observers.delete(this.self)
      }
    },
  )
  return {
    resize: (target) => {
      for (const observer of observers) if (observer.target === target) observer.callback()
    },
  }
}

export function installMotionEnv(initial: Partial<MediaState> = {}): MotionEnv {
  const media: MediaState = { reduced: false, fine: true, desktop: true, ...initial }
  return { media, ...stubMedia(media), ...stubFrames(), ...stubObservers(), ...stubResizes() }
}

export function placeAt(element: Element, rect: { left: number; top: number; width: number; height: number }): void {
  element.getBoundingClientRect = () =>
    ({ ...rect, right: rect.left + rect.width, bottom: rect.top + rect.height }) as DOMRect
}

export function pointerAt(type: string, x: number, y: number, pointerType = 'mouse'): PointerEvent {
  return new PointerEvent(type, { clientX: x, clientY: y, pointerType, bubbles: true })
}
