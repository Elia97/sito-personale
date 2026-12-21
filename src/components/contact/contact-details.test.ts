import { renderToFragment } from '@test/container'
import { describe, expect, it } from 'vitest'

import { COMPANY } from '@/lib/company'

import { it as dictionary } from '@/i18n/strings/it'

import ContactDetails from './contact-details.astro'

const render = () => renderToFragment(ContactDetails, { props: { title: 'Preferisci l’email?', text: 'Scrivimi a' } })

describe('contact-details.astro', () => {
  it("pubblica l'email come link mailto, dopo la frase del pannello", async () => {
    const document = await render()
    const email = document.querySelector('a[href^="mailto:"]')

    expect(email?.getAttribute('href')).toBe(`mailto:${COMPANY.email}`)
    expect(document.querySelector('p')?.textContent?.replace(/\s+/g, ' ').trim()).toBe(`Scrivimi a ${COMPANY.email}.`)
  })

  it("copia l'indirizzo del sito, con i testi d'esito dal dizionario", async () => {
    const button = (await render()).querySelector('button[data-copy]')

    expect(button?.getAttribute('type')).toBe('button')
    expect(button?.getAttribute('data-copy')).toBe(COMPANY.email)
    expect(button?.textContent?.trim()).toBe(dictionary['contact.copy'])
    expect(button?.getAttribute('data-i18n-copied')).toBe(dictionary['contact.copied'])
  })

  it("annuncia l'esito in una regione fuori dal bottone", async () => {
    const status = (await render()).querySelector('[data-copy-status]')

    expect(status?.getAttribute('role')).toBe('status')
    expect(status?.closest('button')).toBeNull()
  })
})
