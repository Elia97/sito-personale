import { describe, expect, it } from 'vitest'

import { contactPageCollectionSchema } from '@/lib/schemas/contact-page'
import { emailSectionSchema } from '@/lib/schemas/contact-page/email'

const email = { section: 'email', title: 'Preferisci l’email?', text: 'Scrivimi a' }

describe('the contact page section schemas', () => {
  it('accept the email block and reject an unknown key', () => {
    expect(emailSectionSchema().safeParse(email).success).toBe(true)
    expect(emailSectionSchema().safeParse({ ...email, adress: 'typo' }).success).toBe(false)
  })

  it('route each file of the page to its section by the section key', () => {
    expect(contactPageCollectionSchema().safeParse(email).success).toBe(true)
    expect(contactPageCollectionSchema().safeParse({ ...email, section: 'terms' }).success).toBe(false)
  })
})
