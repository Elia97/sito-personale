import {
  type Board,
  boardBeside,
  boardInside,
  POINT_COUNT,
  RUST_START,
  type ThreadPose,
  threadPoints,
} from './hero-thread'
import { isDesktopViewport } from './media-queries'
import type { Point } from './spring'

const MAX_PIXEL_RATIO = 2
const MIN_CANVAS_HEIGHT = 96

export interface View {
  board: Board
  offset: Point
  width: number
  height: number
  ratio: number
}

interface Palette {
  thread: string
  rust: string
  shadow: string
}

function measureView(hero: HTMLElement, canvas: HTMLCanvasElement): View {
  const { left, top, width, height } = canvas.getBoundingClientRect()
  const outer = hero.getBoundingClientRect()
  const corner = { x: left - outer.left, y: top - outer.top }
  const board = isDesktopViewport() ? boardBeside(outer.width, outer.height, corner.x) : boardInside(width, height)
  return {
    board,
    offset: { x: corner.x + board.x, y: corner.y + board.y },
    width,
    height,
    ratio: Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO),
  }
}

function readPalette(canvas: HTMLCanvasElement): Palette {
  const style = getComputedStyle(canvas)
  const read = (name: string): string => style.getPropertyValue(name).trim()
  return { thread: read('--thread'), rust: read('--thread-rust'), shadow: read('--thread-shadow') }
}

function resizeCanvas(canvas: HTMLCanvasElement, { width, height, ratio }: View): void {
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
}

function trace(context: CanvasRenderingContext2D, points: readonly Point[]): void {
  context.beginPath()
  for (const { x, y } of points) context.lineTo(x, y)
  context.stroke()
}

function castShadow(context: CanvasRenderingContext2D, light: Point, unit: number, color: string): void {
  const clamp = (value: number, limit: number): number => Math.max(-limit, Math.min(limit, value))
  // Le ombre della tela ignorano la trasformazione: vanno date in pixel della tela.
  context.shadowColor = color
  context.shadowBlur = 8 * unit
  context.shadowOffsetX = clamp((1080 - light.x) / 60, 9) * unit
  context.shadowOffsetY = (clamp((420 - light.y) / 60, 6) + 9) * unit
}

function paintThread(
  context: CanvasRenderingContext2D,
  { board, ratio, height }: View,
  palette: Palette,
  pose: ThreadPose,
  drawn: number,
): void {
  const { width: fullWidth, height: fullHeight } = context.canvas
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, fullWidth, fullHeight)
  if (height < MIN_CANVAS_HEIGHT) return

  const unit = board.scale * ratio
  const points = threadPoints(pose, Math.max(2, Math.floor(POINT_COUNT * drawn)))
  context.setTransform(unit, 0, 0, unit, board.x * ratio, board.y * ratio)
  context.lineJoin = 'round'
  context.lineCap = 'round'

  context.save()
  castShadow(context, pose, unit, palette.shadow)
  context.lineWidth = Math.max(2.6, 1.75 / board.scale)
  context.strokeStyle = palette.thread
  trace(context, points)
  context.restore()

  const end = points.at(-1) as Point
  context.lineWidth = Math.max(3, 2 / board.scale)
  context.strokeStyle = palette.rust
  context.fillStyle = palette.rust
  if (points.length > RUST_START) trace(context, points.slice(RUST_START - 1))
  context.beginPath()
  context.arc(end.x, end.y, drawn > 0.99 ? 7 : 4, 0, Math.PI * 2)
  context.fill()
}

function placeLight(hero: HTMLElement, { board, offset }: View, { x, y }: Point): void {
  hero.style.setProperty('--light-x', `${(offset.x + x * board.scale).toFixed(1)}px`)
  hero.style.setProperty('--light-y', `${(offset.y + y * board.scale).toFixed(1)}px`)
}

export function createPainter(hero: HTMLElement, canvas: HTMLCanvasElement, context: CanvasRenderingContext2D) {
  let view: View | null = null
  let palette: Palette | null = null
  const viewNow = (): View => {
    if (!view) {
      view = measureView(hero, canvas)
      resizeCanvas(canvas, view)
    }
    return view
  }
  const paint = (pose: ThreadPose, drawn: number): void => {
    const seen = viewNow()
    palette ??= readPalette(canvas)
    placeLight(hero, seen, pose)
    paintThread(context, seen, palette, pose, drawn)
  }
  return {
    paint,
    viewNow,
    isStale: () => !(view && palette),
    resized: () => {
      view = null
    },
    recoloured: () => {
      palette = null
    },
  }
}
