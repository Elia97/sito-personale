import { definePanelPages } from '@elia97/pannello'

import CaseStudy from '@/components/agencies/case-study.astro'
import Contact from '@/components/agencies/contact.astro'
import AgenciesHero from '@/components/agencies/hero.astro'
import Panel from '@/components/agencies/panel.astro'
import Terms from '@/components/agencies/terms.astro'
import Guarantees from '@/components/companies/guarantees.astro'
import CompaniesHero from '@/components/companies/hero.astro'
import Pricing from '@/components/companies/pricing.astro'
import Problems from '@/components/companies/problems.astro'
import ContactDetails from '@/components/contact/contact-details.astro'
import About from '@/components/homepage/about.astro'
import Cta from '@/components/homepage/cta.astro'
import Hero from '@/components/homepage/hero.astro'
import Layers from '@/components/homepage/layers.astro'
import Services from '@/components/homepage/services.astro'
import Stack from '@/components/homepage/stack.astro'
import Steps from '@/components/homepage/steps.astro'
import Works from '@/components/homepage/works.astro'
import MessageSentSteps from '@/components/message-sent/steps.astro'
import ProcessHero from '@/components/process/hero.astro'
import LivePanel from '@/components/process/live-panel.astro'
import ProcessSteps from '@/components/process/steps.astro'
import Features from '@/components/software/features.astro'
import Situations from '@/components/software/situations.astro'
import SoftwareWorks from '@/components/software/works.astro'
import Changes from '@/components/wordpress/changes.astro'
import Limits from '@/components/wordpress/limits.astro'
import Proof from '@/components/wordpress/proof.astro'

import { caseStudySectionSchema } from '@/lib/schemas/agencies/case-study'
import { contactSectionSchema } from '@/lib/schemas/agencies/contact'
import { agenciesHeroSectionSchema } from '@/lib/schemas/agencies/hero'
import { panelSectionSchema } from '@/lib/schemas/agencies/panel'
import { termsSectionSchema } from '@/lib/schemas/agencies/terms'
import { guaranteesSectionSchema } from '@/lib/schemas/companies/guarantees'
import { pricingSectionSchema } from '@/lib/schemas/companies/pricing'
import { problemsSectionSchema } from '@/lib/schemas/companies/problems'
import { emailSectionSchema } from '@/lib/schemas/contact-page/email'
import { aboutSectionSchema } from '@/lib/schemas/homepage/about'
import { ctaSectionSchema } from '@/lib/schemas/homepage/cta'
import { heroSectionSchema } from '@/lib/schemas/homepage/hero'
import { layersSectionSchema } from '@/lib/schemas/homepage/layers'
import { servicesSectionSchema } from '@/lib/schemas/homepage/services'
import { stackSectionSchema } from '@/lib/schemas/homepage/stack'
import { stepsSectionSchema } from '@/lib/schemas/homepage/steps'
import { worksSectionSchema } from '@/lib/schemas/homepage/works'
import { livePanelSectionSchema } from '@/lib/schemas/process/live-panel'
import { featuresSectionSchema } from '@/lib/schemas/software/features'
import { situationsSectionSchema } from '@/lib/schemas/software/situations'
import { changesSectionSchema } from '@/lib/schemas/wordpress/changes'
import { limitsSectionSchema } from '@/lib/schemas/wordpress/limits'
import { proofSectionSchema } from '@/lib/schemas/wordpress/proof'

export const pages = definePanelPages({
  homepage: {
    title: 'Homepage',
    sections: {
      hero: { title: 'Testata', file: 'src/content/homepage/hero.yml', schema: heroSectionSchema(), component: Hero },
      services: {
        title: 'Che cosa faccio',
        file: 'src/content/homepage/services.yml',
        schema: servicesSectionSchema(),
        component: Services,
      },
      layers: {
        title: 'Il pannello',
        file: 'src/content/homepage/layers.yml',
        schema: layersSectionSchema(),
        component: Layers,
      },
      works: {
        title: 'Lavori',
        file: 'src/content/homepage/works.yml',
        schema: worksSectionSchema(),
        component: Works,
      },
      stack: {
        title: 'Con che cosa lavoro, anche in Per le agenzie',
        file: 'src/content/homepage/stack.yml',
        schema: stackSectionSchema(),
        component: Stack,
      },
      steps: {
        title: 'Come lavoro',
        file: 'src/content/homepage/steps.yml',
        schema: stepsSectionSchema(),
        component: Steps,
      },
      about: {
        title: 'Chi sono',
        file: 'src/content/homepage/about.yml',
        schema: aboutSectionSchema(),
        component: About,
      },
      cta: { title: 'Banner finale', file: 'src/content/homepage/cta.yml', schema: ctaSectionSchema(), component: Cta },
    },
  },
  agencies: {
    title: 'Per le agenzie',
    sections: {
      hero: {
        title: 'Testata',
        file: 'src/content/agencies/hero.yml',
        schema: agenciesHeroSectionSchema(),
        component: AgenciesHero,
      },
      terms: {
        title: 'I termini',
        file: 'src/content/agencies/terms.yml',
        schema: termsSectionSchema(),
        component: Terms,
      },
      steps: {
        title: 'Come lavoriamo',
        file: 'src/content/agencies/steps.yml',
        schema: stepsSectionSchema(),
        component: Steps,
      },
      panel: {
        title: 'Il pannello',
        file: 'src/content/agencies/panel.yml',
        schema: panelSectionSchema(),
        component: Panel,
      },
      caseStudy: {
        title: 'Il caso',
        file: 'src/content/agencies/case-study.yml',
        schema: caseStudySectionSchema(),
        component: CaseStudy,
      },
      contact: {
        title: 'Banner finale',
        file: 'src/content/agencies/contact.yml',
        schema: contactSectionSchema(),
        component: Contact,
      },
    },
  },
  companies: {
    title: 'Per le aziende',
    sections: {
      hero: {
        title: 'Testata',
        file: 'src/content/companies/hero.yml',
        schema: agenciesHeroSectionSchema(),
        component: CompaniesHero,
      },
      problems: {
        title: 'Il problema',
        file: 'src/content/companies/problems.yml',
        schema: problemsSectionSchema(),
        component: Problems,
      },
      guarantees: {
        title: 'Le garanzie',
        file: 'src/content/companies/guarantees.yml',
        schema: guaranteesSectionSchema(),
        component: Guarantees,
      },
      pricing: {
        title: 'Quanto costa',
        file: 'src/content/companies/pricing.yml',
        schema: pricingSectionSchema(),
        component: Pricing,
      },
      contact: {
        title: 'Banner finale',
        file: 'src/content/companies/contact.yml',
        schema: contactSectionSchema(),
        component: Contact,
      },
    },
  },
  process: {
    title: 'Come lavoro',
    sections: {
      hero: {
        title: 'Testata',
        file: 'src/content/process/hero.yml',
        schema: agenciesHeroSectionSchema(),
        component: ProcessHero,
      },
      steps: {
        title: 'I passi',
        file: 'src/content/process/steps.yml',
        schema: stepsSectionSchema(),
        component: ProcessSteps,
      },
      livePanel: {
        title: 'Chi aggiorna i contenuti',
        file: 'src/content/process/live-panel.yml',
        schema: livePanelSectionSchema(),
        component: LivePanel,
      },
      contact: {
        title: 'Banner finale',
        file: 'src/content/process/contact.yml',
        schema: contactSectionSchema(),
        component: Contact,
      },
    },
  },
  software: {
    title: 'Software su misura',
    sections: {
      hero: {
        title: 'Testata',
        file: 'src/content/software/hero.yml',
        schema: agenciesHeroSectionSchema(),
        component: AgenciesHero,
      },
      situations: {
        title: 'Quando serve',
        file: 'src/content/software/situations.yml',
        schema: situationsSectionSchema(),
        component: Situations,
      },
      works: {
        title: 'I lavori',
        file: 'src/content/software/works.yml',
        schema: worksSectionSchema(),
        component: SoftwareWorks,
      },
      steps: {
        title: 'Come si comincia',
        file: 'src/content/software/steps.yml',
        schema: stepsSectionSchema(),
        component: Steps,
      },
      features: {
        title: 'Che cosa ti resta',
        file: 'src/content/software/features.yml',
        schema: featuresSectionSchema(),
        component: Features,
      },
      contact: {
        title: 'Banner finale',
        file: 'src/content/software/contact.yml',
        schema: contactSectionSchema(),
        component: Contact,
      },
    },
  },
  contactPage: {
    title: 'Contatti',
    sections: {
      hero: {
        title: 'Testata',
        file: 'src/content/contact-page/hero.yml',
        schema: agenciesHeroSectionSchema(),
        component: AgenciesHero,
      },
      email: {
        title: 'L’email',
        file: 'src/content/contact-page/email.yml',
        schema: emailSectionSchema(),
        component: ContactDetails,
      },
    },
  },
  messageSent: {
    title: 'Messaggio inviato',
    sections: {
      hero: {
        title: 'Testata',
        file: 'src/content/message-sent/hero.yml',
        schema: agenciesHeroSectionSchema(),
        component: AgenciesHero,
      },
      steps: {
        title: 'Che cosa succede',
        file: 'src/content/message-sent/steps.yml',
        schema: stepsSectionSchema(),
        component: MessageSentSteps,
      },
    },
  },
  wordpress: {
    title: 'Da WordPress ad Astro',
    sections: {
      hero: {
        title: 'Testata',
        file: 'src/content/wordpress/hero.yml',
        schema: agenciesHeroSectionSchema(),
        component: CompaniesHero,
      },
      changes: {
        title: 'Che cosa cambia',
        file: 'src/content/wordpress/changes.yml',
        schema: changesSectionSchema(),
        component: Changes,
      },
      limits: {
        title: 'Tu o io',
        file: 'src/content/wordpress/limits.yml',
        schema: limitsSectionSchema(),
        component: Limits,
      },
      steps: {
        title: 'Come si passa',
        file: 'src/content/wordpress/steps.yml',
        schema: stepsSectionSchema(),
        component: Steps,
      },
      proof: {
        title: 'La prova',
        file: 'src/content/wordpress/proof.yml',
        schema: proofSectionSchema(),
        component: Proof,
      },
      contact: {
        title: 'Banner finale',
        file: 'src/content/wordpress/contact.yml',
        schema: contactSectionSchema(),
        component: Contact,
      },
    },
  },
})
