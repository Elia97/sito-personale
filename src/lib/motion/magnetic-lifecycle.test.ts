// @vitest-environment happy-dom

import { installMotionEnv, placeAt, pointerAt } from '@test/helpers/motion-env'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { bindMagnetic } from '@/lib/motion/magnetic'

function renderButton(): HTMLElement {
  document.body.innerHTML = '<a id="plain" data-magnetic>Contatti</a>'
  const button = document.getElementById('plain') as HTMLElement
  placeAt(button, { left: 100, top: 100, width: 100, height: 40 })
  return button
}

const pull = (): boolean => document.dispatchEvent(pointerAt('pointermove', 220, 120))

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
})

describe('bindMagnetic — when it runs', () => {
  it('stays off with reduced motion', () => {
    const env = installMotionEnv({ reduced: true })
    const button = renderButton()
    bindMagnetic()

    pull()

    expect(env.pendingFrames()).toBe(0)
    expect(button.style.translate).toBe('')
  })

  it('stays off without a fine pointer', () => {
    const env = installMotionEnv({ fine: false })
    renderButton()
    bindMagnetic()

    pull()

    expect(env.pendingFrames()).toBe(0)
  })

  it('stops at once when reduced motion turns on, and starts again when it turns off', () => {
    const env = installMotionEnv()
    const button = renderButton()
    bindMagnetic()
    pull()
    env.runFrames(30)

    env.setMedia({ reduced: true })
    expect(button.style.translate).toBe('')
    expect(env.pendingFrames()).toBe(0)

    env.setMedia({ reduced: false })
    pull()
    env.runFrames(30)
    expect(button.style.translate).not.toBe('')
  })

  it('keeps running when only the viewport changes', () => {
    const env = installMotionEnv()
    const button = renderButton()
    bindMagnetic()

    env.setMedia({ desktop: false })
    pull()
    env.runFrames(30)

    expect(button.style.translate).not.toBe('')
  })
})

describe('bindMagnetic — the binding', () => {
  it('starts once, however many times the page loads', () => {
    installMotionEnv()
    renderButton()
    const listen = vi.spyOn(document, 'addEventListener')

    bindMagnetic()
    document.dispatchEvent(new Event('astro:page-load'))

    expect(listen.mock.calls.filter(([type]) => type === 'pointermove')).toHaveLength(1)
  })

  it('asks for one frame, however many moves arrive before it', () => {
    const env = installMotionEnv()
    renderButton()
    bindMagnetic()

    pull()
    pull()

    expect(env.pendingFrames()).toBe(1)
  })

  it('does not measure on a scroll while no pointer is around', () => {
    const env = installMotionEnv()
    const button = renderButton()
    const measure = vi.spyOn(button, 'getBoundingClientRect')
    bindMagnetic()

    document.dispatchEvent(new Event('scroll'))
    env.runFrames()

    expect(measure).not.toHaveBeenCalled()
  })

  it('resets the elements and drops the pending frame before the page swaps', () => {
    const env = installMotionEnv()
    const button = renderButton()
    bindMagnetic()
    pull()
    env.runFrames(10)

    document.dispatchEvent(new Event('astro:before-swap'))
    pull()

    expect(button.style.translate).toBe('')
    expect(env.cancelled()).toBe(1)
    expect(env.pendingFrames()).toBe(0)
  })
})
