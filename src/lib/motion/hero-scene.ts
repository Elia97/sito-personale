import { createMotionBinding } from './binding'
import { gatedEffect } from './gated-effect'
import { hasFinePointer, isDesktopViewport, prefersReducedMotion } from './media-queries'
import type { Point } from './spring'

interface ScenePose {
  x: number
  y: number
  lightX: number
  lightY: number
}

interface Rect {
  left: number
  top: number
  width: number
  height: number
}

const REST_POSE: ScenePose = { x: 0, y: 0, lightX: 70, lightY: 40 }
const EASE_PER_FRAME = 0.1
const FRAME_MS = 1000 / 60
const MAX_FRAME_MS = 34
const TILT_EPSILON = 0.001
const LIGHT_EPSILON = 0.05

const clampUnit = (value: number): number => Math.max(-1, Math.min(1, value))

export function pointerToScene(clientX: number, clientY: number, rect: Rect): ScenePose {
  const x = clampUnit(((clientX - rect.left) / rect.width) * 2 - 1)
  const y = clampUnit(((clientY - rect.top) / rect.height) * 2 - 1)
  return { x, y, lightX: (x + 1) * 50, lightY: (y + 1) * 50 }
}

export function easePose(current: ScenePose, target: ScenePose, elapsedMs: number): ScenePose {
  const amount = 1 - (1 - EASE_PER_FRAME) ** (elapsedMs / FRAME_MS)
  const ease = (from: number, to: number): number => from + (to - from) * amount
  return {
    x: ease(current.x, target.x),
    y: ease(current.y, target.y),
    lightX: ease(current.lightX, target.lightX),
    lightY: ease(current.lightY, target.lightY),
  }
}

export function isPoseSettled(current: ScenePose, target: ScenePose): boolean {
  const tilt = Math.max(Math.abs(target.x - current.x), Math.abs(target.y - current.y))
  const light = Math.max(Math.abs(target.lightX - current.lightX), Math.abs(target.lightY - current.lightY))
  return tilt < TILT_EPSILON && light < LIGHT_EPSILON
}

const SCENE_PROPERTIES = ['--scene-x', '--scene-y', '--light-x', '--light-y'] as const

function paintPose(scene: HTMLElement, pose: ScenePose): void {
  scene.style.setProperty('--scene-x', pose.x.toFixed(4))
  scene.style.setProperty('--scene-y', pose.y.toFixed(4))
  scene.style.setProperty('--light-x', `${pose.lightX.toFixed(2)}%`)
  scene.style.setProperty('--light-y', `${pose.lightY.toFixed(2)}%`)
}

function targetFor(pointer: Point, hero: Rect, scene: Rect): ScenePose {
  const { x, y } = pointerToScene(pointer.x, pointer.y, hero)
  const { lightX, lightY } = pointerToScene(pointer.x, pointer.y, scene)
  return { x, y, lightX, lightY }
}

interface HeroHandlers {
  move: (pointer: Point) => void
  leave: () => void
  invalidate: () => void
}

function listenToHero(hero: HTMLElement, { move, leave, invalidate }: HeroHandlers, signal: AbortSignal): void {
  const onMove = (event: PointerEvent): void => {
    if (event.pointerType !== 'touch') move({ x: event.clientX, y: event.clientY })
  }
  hero.addEventListener('pointermove', onMove, { passive: true, signal })
  hero.addEventListener('pointerleave', leave, { signal })
  hero.addEventListener('pointerenter', invalidate, { signal })
  document.addEventListener('scroll', invalidate, { capture: true, passive: true, signal })
  window.addEventListener('resize', invalidate, { signal })
}

function followHero(hero: HTMLElement, scene: HTMLElement, signal: AbortSignal): () => void {
  let current = REST_POSE
  let target = REST_POSE
  let pointer: Point | null = null
  let rects: { hero: Rect; scene: Rect } | null = null
  let visible = true
  let frame = 0
  let last = 0

  const tick = (now: number): void => {
    frame = 0
    const elapsed = Math.min(now - last, MAX_FRAME_MS)
    last = now
    if (pointer) {
      rects ??= { hero: hero.getBoundingClientRect(), scene: scene.getBoundingClientRect() }
      target = targetFor(pointer, rects.hero, rects.scene)
    }
    const next = easePose(current, target, elapsed)
    current = isPoseSettled(next, target) ? target : next
    paintPose(scene, current)
    if (current !== target) request()
  }
  const request = (): void => {
    if (frame === 0 && visible) frame = requestAnimationFrame(tick)
  }
  const pause = (): void => {
    cancelAnimationFrame(frame)
    frame = 0
  }

  listenToHero(
    hero,
    {
      move: (next) => {
        pointer = next
        request()
      },
      leave: () => {
        pointer = null
        target = REST_POSE
        request()
      },
      invalidate: () => {
        rects = null
      },
    },
    signal,
  )

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) visible = entry.isIntersecting
    if (visible) request()
    else pause()
  })
  observer.observe(hero)

  return () => {
    observer.disconnect()
    pause()
    for (const property of SCENE_PROPERTIES) scene.style.removeProperty(property)
  }
}

function startHeroScenes(): () => void {
  const abort = new AbortController()
  const stops: Array<() => void> = []
  for (const hero of document.querySelectorAll<HTMLElement>('[data-hero]')) {
    const scene = hero.querySelector<HTMLElement>('[data-hero-scene]')
    if (scene) stops.push(followHero(hero, scene, abort.signal))
  }
  return () => {
    abort.abort()
    for (const stop of stops) stop()
  }
}

const heroScene = gatedEffect(() => !prefersReducedMotion() && hasFinePointer() && isDesktopViewport(), startHeroScenes)

export const bindHeroScene = createMotionBinding(heroScene.setup, heroScene.cleanup)
