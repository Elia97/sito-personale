import { describe, expect, it } from 'vitest'

import { messageSentCollectionSchema } from '@/lib/schemas/message-sent'

const hero = { section: 'hero', eyebrow: 'Contatti', title: 'Il messaggio è arrivato', subtitle: 'Ti rispondo presto.' }

describe('the message-sent section schemas', () => {
  it('route each file of the page to its section by the section key', () => {
    expect(messageSentCollectionSchema().safeParse(hero).success).toBe(true)
    expect(messageSentCollectionSchema().safeParse({ ...hero, section: 'email' }).success).toBe(false)
  })
})
