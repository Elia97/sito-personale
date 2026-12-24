import { createMotionBinding } from './binding'

let controller: AbortController | null = null

function light(root: HTMLElement, chosen: HTMLElement): void {
  root.dataset.stack = chosen.dataset.stackChoose
  for (const choice of root.querySelectorAll('[data-stack-choose]'))
    choice.setAttribute('aria-pressed', String(choice === chosen))
}

function setupStack(): void {
  if (controller) return
  const root = document.querySelector<HTMLElement>('[data-stack]')
  if (!root) return
  controller = new AbortController()
  root.addEventListener(
    'click',
    (event) => {
      const chosen = (event.target as Element).closest<HTMLElement>('[data-stack-choose]')
      if (chosen) light(root, chosen)
    },
    { signal: controller.signal },
  )
}

function cleanupStack(): void {
  controller?.abort()
  controller = null
}

export const bindStack = createMotionBinding(setupStack, cleanupStack)
