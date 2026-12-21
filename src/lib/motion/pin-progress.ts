export function pinProgress(track: HTMLElement, pin: HTMLElement): number | null {
  const pinStyle = getComputedStyle(pin)
  if (pinStyle.position !== 'sticky') return null
  const rect = track.getBoundingClientRect()
  const distance = rect.height - pin.offsetHeight
  if (distance <= 0) return null
  return (Number.parseFloat(pinStyle.top) - rect.top) / distance
}
