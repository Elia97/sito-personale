import { describe, expect, it } from 'vitest'

import { processCollectionSchema } from '@/lib/schemas/process'
import { livePanelSectionSchema } from '@/lib/schemas/process/live-panel'

const article = { title: 'Le novità di dicembre', text: 'Gli orari delle feste.' }

const livePanel = {
  section: 'livePanel',
  title: 'Chi aggiorna i contenuti',
  text: 'Ogni sito arriva con il suo pannello.',
  example: {
    text: 'Smoothie aggiorna il blog.',
    action: { label: 'Leggi il caso', url: '/lavori/smoothie-communicate' },
  },
  demo: { address: 'il-tuo-sito.it/blog', date: 'Blog · 19 dicembre', before: article, after: article },
}

describe('the process section schemas', () => {
  it('accept a well-formed live panel and reject an unknown key', () => {
    expect(livePanelSectionSchema().safeParse(livePanel).success).toBe(true)
    expect(livePanelSectionSchema().safeParse({ ...livePanel, subtitile: 'typo' }).success).toBe(false)
  })

  it('reject a demo article without its text', () => {
    const demo = { ...livePanel.demo, after: { title: 'Solo il titolo' } }
    expect(livePanelSectionSchema().safeParse({ ...livePanel, demo }).success).toBe(false)
  })

  it('route each file of the page to its section by the section key', () => {
    expect(processCollectionSchema().safeParse(livePanel).success).toBe(true)
    expect(processCollectionSchema().safeParse({ ...livePanel, section: 'terms' }).success).toBe(false)
  })
})
