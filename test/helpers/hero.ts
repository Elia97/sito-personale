import { vi } from 'vitest'

import { type MotionEnv, placeAt } from './motion-env'

interface Drawing {
  strokes: Array<{ color: string; points: Array<[number, number]> }>
  dot: [number, number] | null
  dotRadius: number
  frames: number
}

// happy-dom non ha un contesto 2D.
export function stubCanvas(): Drawing {
  const drawing: Drawing = { strokes: [], dot: null, dotRadius: 0, frames: 0 }
  let path: Array<[number, number]> = []
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
    const context = {
      canvas: this,
      strokeStyle: '',
      setTransform: () => {},
      save: () => {},
      restore: () => {},
      fill: () => {},
      clearRect: () => {
        drawing.frames += 1
        drawing.strokes = []
        drawing.dot = null
      },
      beginPath: () => {
        path = []
      },
      lineTo: (x: number, y: number) => path.push([x, y]),
      stroke: () => drawing.strokes.push({ color: context.strokeStyle, points: path }),
      arc: (x: number, y: number, radius: number) => {
        drawing.dot = [x, y]
        drawing.dotRadius = radius
      },
    }
    return context as unknown as CanvasRenderingContext2D
  } as never)
  return drawing
}

export function renderHero(canvasHeight = 800): { hero: HTMLElement; canvas: HTMLCanvasElement; header: HTMLElement } {
  document.body.innerHTML =
    '<header data-header-tone></header><section data-hero><canvas data-hero-thread></canvas></section>'
  const find = <T extends Element>(selector: string): T => document.querySelector<T>(selector) as T
  const hero = find<HTMLElement>('[data-hero]')
  const canvas = find<HTMLCanvasElement>('[data-hero-thread]')
  placeAt(hero, { left: 0, top: 0, width: 1440, height: 800 })
  placeAt(canvas, { left: 672, top: 0, width: 768, height: canvasHeight })
  return { hero, canvas, header: find<HTMLElement>('[data-header-tone]') }
}

// 180 fotogrammi superano DRAW_MS di src/lib/motion/hero-scene.ts.
export const drawAll = (env: MotionEnv): void => env.runFrames(180)
