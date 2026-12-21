// @vitest-environment happy-dom

import { installMotionEnv, type MotionEnv } from '@test/helpers/motion-env'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { bindHeaderTone } from '@/lib/motion/header-tone'

const HEADER = '<header data-header-tone></header>'
const PAGE = `<section id="paper"></section>
  <section id="works" class="dark bg-ink"></section>
  <section id="contact" class="dark bg-ink"></section>
  <footer id="footer" class="dark bg-ink"></footer>`

const byId = (id: string): Element => document.getElementById(id) as Element
const isInk = (): boolean | undefined => document.querySelector('header')?.classList.contains('dark')

let env: MotionEnv

beforeEach(() => {
  env = installMotionEnv()
  document.body.innerHTML = HEADER + PAGE
})

afterEach(() => {
  document.dispatchEvent(new Event('astro:before-swap'))
  vi.unstubAllGlobals()
})

describe('bindHeaderTone', () => {
  it("segue le sezioni d'inchiostro e il footer, non quelle di carta", () => {
    bindHeaderTone()

    expect(env.observed().map((section) => section.id)).toEqual(['works', 'contact', 'footer'])
  })

  it("diventa d'inchiostro sopra una sezione scura e torna di carta quando esce", () => {
    bindHeaderTone()

    env.intersect(byId('works'), true)
    expect(isInk()).toBe(true)

    env.intersect(byId('works'), false)
    expect(isInk()).toBe(false)
  })

  it("resta d'inchiostro fra due sezioni scure attaccate, anche se la nuova entra prima che la vecchia esca", () => {
    bindHeaderTone()

    env.intersect(byId('works'), true)
    env.intersect(byId('contact'), true)
    env.intersect(byId('works'), false)

    expect(isInk()).toBe(true)
  })

  it('al resize rifà la linea di osservazione', () => {
    bindHeaderTone()

    window.dispatchEvent(new Event('resize'))

    expect(env.disconnected()).toBe(1)
    expect(env.observed()).toHaveLength(6)
  })

  it('allo scambio della pagina smette di osservare e di ascoltare il resize', () => {
    bindHeaderTone()

    document.dispatchEvent(new Event('astro:before-swap'))
    window.dispatchEvent(new Event('resize'))

    expect(env.disconnected()).toBe(1)
    expect(env.observed()).toHaveLength(3)
  })

  it("non osserva niente quando l'header sta sopra l'hero", () => {
    document.body.innerHTML = `<header></header>${PAGE}`

    bindHeaderTone()

    expect(env.observed()).toEqual([])
  })
})
