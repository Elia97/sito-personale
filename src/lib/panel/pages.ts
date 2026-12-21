import { definePanelPages } from '@elia97/pannello'

import { caseStudySectionSchema } from '@/lib/schemas/agencies/case-study'
import { contactSectionSchema } from '@/lib/schemas/agencies/contact'
import { agenciesHeroSectionSchema } from '@/lib/schemas/agencies/hero'
import { termsSectionSchema } from '@/lib/schemas/agencies/terms'
import { emailSectionSchema } from '@/lib/schemas/contact-page/email'
import { aboutSectionSchema } from '@/lib/schemas/homepage/about'
import { ctaSectionSchema } from '@/lib/schemas/homepage/cta'
import { heroSectionSchema } from '@/lib/schemas/homepage/hero'
import { servicesSectionSchema } from '@/lib/schemas/homepage/services'
import { stepsSectionSchema } from '@/lib/schemas/homepage/steps'
import { worksSectionSchema } from '@/lib/schemas/homepage/works'
import { livePanelSectionSchema } from '@/lib/schemas/process/live-panel'
import { featuresSectionSchema } from '@/lib/schemas/software/features'
import { situationsSectionSchema } from '@/lib/schemas/software/situations'

export const pages = definePanelPages({
  homepage: {
    title: 'Homepage',
    sections: {
      hero: { title: 'Testata', file: 'src/content/homepage/hero.yml', schema: heroSectionSchema() },
      services: {
        title: 'Che cosa faccio',
        file: 'src/content/homepage/services.yml',
        schema: servicesSectionSchema(),
      },
      works: { title: 'Lavori', file: 'src/content/homepage/works.yml', schema: worksSectionSchema() },
      steps: { title: 'Come lavoro', file: 'src/content/homepage/steps.yml', schema: stepsSectionSchema() },
      about: { title: 'Chi sono', file: 'src/content/homepage/about.yml', schema: aboutSectionSchema() },
      cta: { title: 'Banner finale', file: 'src/content/homepage/cta.yml', schema: ctaSectionSchema() },
    },
  },
  agencies: {
    title: 'Per le agenzie',
    sections: {
      hero: { title: 'Testata', file: 'src/content/agencies/hero.yml', schema: agenciesHeroSectionSchema() },
      terms: { title: 'I termini', file: 'src/content/agencies/terms.yml', schema: termsSectionSchema() },
      steps: { title: 'Come lavoriamo', file: 'src/content/agencies/steps.yml', schema: stepsSectionSchema() },
      caseStudy: { title: 'Il caso', file: 'src/content/agencies/case-study.yml', schema: caseStudySectionSchema() },
      contact: { title: 'Banner finale', file: 'src/content/agencies/contact.yml', schema: contactSectionSchema() },
    },
  },
  process: {
    title: 'Come lavoro',
    sections: {
      hero: { title: 'Testata', file: 'src/content/process/hero.yml', schema: agenciesHeroSectionSchema() },
      steps: { title: 'I passi', file: 'src/content/process/steps.yml', schema: stepsSectionSchema() },
      livePanel: {
        title: 'Chi aggiorna i contenuti',
        file: 'src/content/process/live-panel.yml',
        schema: livePanelSectionSchema(),
      },
      contact: { title: 'Banner finale', file: 'src/content/process/contact.yml', schema: contactSectionSchema() },
    },
  },
  software: {
    title: 'Software su misura',
    sections: {
      hero: { title: 'Testata', file: 'src/content/software/hero.yml', schema: agenciesHeroSectionSchema() },
      situations: {
        title: 'Quando serve',
        file: 'src/content/software/situations.yml',
        schema: situationsSectionSchema(),
      },
      works: { title: 'I lavori', file: 'src/content/software/works.yml', schema: worksSectionSchema() },
      steps: { title: 'Come si comincia', file: 'src/content/software/steps.yml', schema: stepsSectionSchema() },
      features: {
        title: 'Che cosa ti resta',
        file: 'src/content/software/features.yml',
        schema: featuresSectionSchema(),
      },
      contact: { title: 'Banner finale', file: 'src/content/software/contact.yml', schema: contactSectionSchema() },
    },
  },
  contactPage: {
    title: 'Contatti',
    sections: {
      hero: { title: 'Testata', file: 'src/content/contact-page/hero.yml', schema: agenciesHeroSectionSchema() },
      email: { title: 'L’email', file: 'src/content/contact-page/email.yml', schema: emailSectionSchema() },
    },
  },
  messageSent: {
    title: 'Messaggio inviato',
    sections: {
      hero: { title: 'Testata', file: 'src/content/message-sent/hero.yml', schema: agenciesHeroSectionSchema() },
      steps: { title: 'Che cosa succede', file: 'src/content/message-sent/steps.yml', schema: stepsSectionSchema() },
    },
  },
})
