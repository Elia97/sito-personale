const FRAME_MS = 1000 / 60

export const clamp01 = (value: number): number => Math.max(0, Math.min(1, value))

export function smoothstep(value: number): number {
  const t = clamp01(value)
  return t * t * (3 - 2 * t)
}

export function frameEase(perFrame: number, elapsedMs: number): number {
  return 1 - (1 - perFrame) ** (elapsedMs / FRAME_MS)
}
