// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { MAX_SHIFT_PX, pointerShift, tiltShift } from '@/lib/motion/menu-light'

let reducedMotion = false

function renderMenu(): { panel: HTMLElement; light: HTMLElement; toggle: HTMLButtonElement } {
  document.body.innerHTML = `
    <button data-mobile-nav-toggle>menu</button>
    <div data-mobile-nav hidden><div data-menu-light></div></div>`
  return {
    panel: document.querySelector<HTMLElement>('[data-mobile-nav]') as HTMLElement,
    light: document.querySelector<HTMLElement>('[data-menu-light]') as HTMLElement,
    toggle: document.querySelector<HTMLButtonElement>('[data-mobile-nav-toggle]') as HTMLButtonElement,
  }
}

async function bind(): Promise<void> {
  const { bindMenuLight } = await import('@/lib/motion/menu-light')
  bindMenuLight()
}

const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0))
const shiftOf = (light: HTMLElement): string[] => [
  light.style.getPropertyValue('--menu-light-x'),
  light.style.getPropertyValue('--menu-light-y'),
]

function orientation(beta: number, gamma: number): Event {
  return Object.assign(new Event('deviceorientation'), { beta, gamma })
}

async function tiltAfterTouch(): Promise<string[]> {
  const { panel, light, toggle } = renderMenu()
  await bind()
  toggle.click()
  panel.hidden = false
  await flush()
  window.dispatchEvent(orientation(15, 30))
  return shiftOf(light)
}

beforeEach(() => {
  reducedMotion = false
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: reducedMotion && query.includes('reduce'), media: query }))
  vi.resetModules()
})

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('pointerShift', () => {
  const rect = new DOMRect(0, 0, 400, 800)

  it('al centro del menu non sposta la luce', () => {
    expect(pointerShift(200, 400, rect)).toEqual({ x: 0, y: 0 })
  })

  it('agli angoli la sposta al massimo, e non oltre fuori dal menu', () => {
    expect(pointerShift(0, 0, rect)).toEqual({ x: -MAX_SHIFT_PX, y: -MAX_SHIFT_PX })
    expect(pointerShift(900, 1600, rect)).toEqual({ x: MAX_SHIFT_PX, y: MAX_SHIFT_PX })
  })
})

describe('tiltShift', () => {
  it('con il telefono tenuto in mano lascia la luce al centro', () => {
    expect(tiltShift(45, 0)).toEqual({ x: 0, y: 0 })
  })

  it("segue l'inclinazione fino allo spostamento massimo", () => {
    expect(tiltShift(15, 30)).toEqual({ x: MAX_SHIFT_PX, y: -MAX_SHIFT_PX })
    expect(tiltShift(180, -90)).toEqual({ x: -MAX_SHIFT_PX, y: MAX_SHIFT_PX })
  })

  it('senza dati di orientamento resta al centro', () => {
    expect(tiltShift(null, null)).toEqual({ x: 0, y: 0 })
  })
})

describe('la luce del menu e il puntatore', () => {
  it('segue il puntatore solo a menu aperto, e torna al centro alla chiusura', async () => {
    const { panel, light } = renderMenu()
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 400, 800))
    await bind()

    panel.dispatchEvent(new PointerEvent('pointermove', { clientX: 0, clientY: 0 }))
    expect(shiftOf(light)).toEqual(['', ''])

    panel.hidden = false
    await flush()
    panel.dispatchEvent(new PointerEvent('pointermove', { clientX: 0, clientY: 0 }))
    expect(shiftOf(light)).toEqual([`-${MAX_SHIFT_PX}px`, `-${MAX_SHIFT_PX}px`])

    panel.hidden = true
    await flush()
    expect(shiftOf(light)).toEqual(['0px', '0px'])
  })
})

describe("la luce del menu e l'inclinazione", () => {
  it("chiede il permesso dell'orientamento al primo tocco del bottone, e con il sì segue l'inclinazione", async () => {
    const requestPermission = vi.fn().mockResolvedValue('granted')
    vi.stubGlobal('DeviceOrientationEvent', { requestPermission })
    const { panel, light, toggle } = renderMenu()
    await bind()

    toggle.click()
    toggle.click()
    panel.hidden = false
    await flush()
    window.dispatchEvent(orientation(15, 30))

    expect(requestPermission).toHaveBeenCalledOnce()
    expect(shiftOf(light)).toEqual([`${MAX_SHIFT_PX}px`, `-${MAX_SHIFT_PX}px`])
  })

  it("senza la richiesta di permesso, come su Android, segue subito l'inclinazione", async () => {
    vi.stubGlobal('DeviceOrientationEvent', {})
    expect(await tiltAfterTouch()).toEqual([`${MAX_SHIFT_PX}px`, `-${MAX_SHIFT_PX}px`])
  })

  it.each([
    ['con il permesso negato', { requestPermission: vi.fn().mockResolvedValue('denied') }],
    ['con la richiesta che fallisce', { requestPermission: vi.fn().mockRejectedValue(new Error('NotAllowedError')) }],
    ["senza l'API dell'orientamento", undefined],
  ])("%s ignora l'inclinazione", async (_name, api) => {
    vi.stubGlobal('DeviceOrientationEvent', api)
    expect(await tiltAfterTouch()).toEqual(['', ''])
  })

  it('con il movimento ridotto non ascolta niente', async () => {
    reducedMotion = true
    const { panel, light } = renderMenu()
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 400, 800))
    await bind()

    panel.hidden = false
    await flush()
    panel.dispatchEvent(new PointerEvent('pointermove', { clientX: 0, clientY: 0 }))

    expect(shiftOf(light)).toEqual(['', ''])
  })
})

describe('la luce del menu fra due pagine', () => {
  it('a astro:before-swap smette di ascoltare, e a astro:page-load riparte una volta sola', async () => {
    const { panel, light } = renderMenu()
    vi.spyOn(panel, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 400, 800))
    const addListener = vi.spyOn(panel, 'addEventListener')
    await bind()
    document.dispatchEvent(new Event('astro:page-load'))

    document.dispatchEvent(new Event('astro:before-swap'))
    panel.hidden = false
    await flush()
    panel.dispatchEvent(new PointerEvent('pointermove', { clientX: 0, clientY: 0 }))
    expect(shiftOf(light)).toEqual(['', ''])

    document.dispatchEvent(new Event('astro:page-load'))
    panel.setAttribute('hidden', '')
    panel.removeAttribute('hidden')
    await flush()
    expect(addListener.mock.calls.filter(([type]) => type === 'pointermove')).toHaveLength(1)
  })
})
