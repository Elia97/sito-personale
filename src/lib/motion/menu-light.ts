import { createMotionBinding } from './binding'
import { prefersReducedMotion } from './media-queries'

export const MAX_SHIFT_PX = 40
const FULL_TILT_DEG = 30
const REST_BETA_DEG = 45

interface Shift {
  x: number
  y: number
}

interface OrientationPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

const clamp = (value: number): number => Math.max(-1, Math.min(1, value))

export function pointerShift(clientX: number, clientY: number, rect: DOMRect): Shift {
  const x = clamp(((clientX - rect.left) / rect.width) * 2 - 1)
  const y = clamp(((clientY - rect.top) / rect.height) * 2 - 1)
  return { x: Math.round(x * MAX_SHIFT_PX), y: Math.round(y * MAX_SHIFT_PX) }
}

export function tiltShift(beta: number | null, gamma: number | null): Shift {
  const x = clamp((gamma ?? 0) / FULL_TILT_DEG)
  const y = clamp(((beta ?? REST_BETA_DEG) - REST_BETA_DEG) / FULL_TILT_DEG)
  return { x: Math.round(x * MAX_SHIFT_PX), y: Math.round(y * MAX_SHIFT_PX) }
}

let tiltAllowed = false
let tiltAsked = false
const cleanups: Array<() => void> = []

function moveLight(light: HTMLElement, { x, y }: Shift): void {
  light.style.setProperty('--menu-light-x', `${x}px`)
  light.style.setProperty('--menu-light-y', `${y}px`)
}

function orientationApi(): OrientationPermission | undefined {
  return window.DeviceOrientationEvent as OrientationPermission | undefined
}

// Safari su iOS espone l'orientamento solo dopo `requestPermission()`, chiamato dentro un gesto.
async function askTiltPermission(): Promise<void> {
  tiltAsked = true
  const api = orientationApi()
  if (!api) return
  if (typeof api.requestPermission !== 'function') {
    tiltAllowed = true
    return
  }
  try {
    tiltAllowed = (await api.requestPermission()) === 'granted'
  } catch {
    tiltAllowed = false
  }
}

function followWhileOpen(panel: HTMLElement, light: HTMLElement): () => void {
  const onPointerMove = (event: PointerEvent): void => {
    moveLight(light, pointerShift(event.clientX, event.clientY, panel.getBoundingClientRect()))
  }
  const onOrientation = (event: DeviceOrientationEvent): void => {
    if (tiltAllowed) moveLight(light, tiltShift(event.beta, event.gamma))
  }

  const sync = (): void => {
    if (!panel.hidden) {
      panel.addEventListener('pointermove', onPointerMove)
      window.addEventListener('deviceorientation', onOrientation)
      return
    }
    panel.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('deviceorientation', onOrientation)
    moveLight(light, { x: 0, y: 0 })
  }

  const observer = new MutationObserver(sync)
  observer.observe(panel, { attributes: true, attributeFilter: ['hidden'] })

  return () => {
    observer.disconnect()
    panel.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('deviceorientation', onOrientation)
  }
}

function setupMenuLight(): void {
  const panel = document.querySelector<HTMLElement>('[data-mobile-nav]')
  const light = document.querySelector<HTMLElement>('[data-menu-light]')
  const toggle = document.querySelector<HTMLButtonElement>('[data-mobile-nav-toggle]')
  // createMotionBinding esegue setup due volte a caricamento freddo.
  if (!panel || !light || !toggle || light.dataset.menuLightReady !== undefined) return
  if (prefersReducedMotion()) return
  light.dataset.menuLightReady = ''

  const onToggleClick = (): void => {
    if (!tiltAsked) void askTiltPermission()
  }
  toggle.addEventListener('click', onToggleClick)
  const stopFollowing = followWhileOpen(panel, light)

  cleanups.push(() => {
    toggle.removeEventListener('click', onToggleClick)
    stopFollowing()
    delete light.dataset.menuLightReady
  })
}

function cleanupMenuLight(): void {
  for (const cleanup of cleanups.splice(0)) cleanup()
}

export const bindMenuLight = createMotionBinding(setupMenuLight, cleanupMenuLight)
