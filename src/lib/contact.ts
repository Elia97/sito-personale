import { z } from 'astro/zod'

import { consentField, schemaByLocale } from '@/lib/forms/form-fields'
import { honeypotShape } from '@/lib/forms/honeypot-schema'
import { identityShape } from '@/lib/forms/identity-fields'

import { useTranslations } from '@/i18n/translate'

export const PROJECT_TYPES = ['site', 'ecommerce', 'app', 'unsure'] as const
export const AUDIENCES = ['agency', 'company'] as const
export const TIMINGS = ['month', 'quarter', 'later', 'unsure'] as const

function optionalChoice<const Values extends readonly [string, ...string[]]>(values: Values, error: string) {
  return z.union([z.enum(values), z.literal('')], { error }).default('')
}

function contactSchemaFor(locale: string) {
  const t = useTranslations(locale)
  // [HARD] Il form è `novalidate` (contact-form.astro): `required` nel markup vale solo se è qui.
  return z.object({
    locale: z.literal(locale),
    ...honeypotShape,
    projectType: z.enum(PROJECT_TYPES, { error: t('forms.error.projectTypeRequired') }),
    audience: optionalChoice(AUDIENCES, t('forms.error.reload')),
    timing: optionalChoice(TIMINGS, t('forms.error.reload')),
    message: z
      .string()
      .trim()
      .max(2000, { error: t('forms.error.messageTooLong') })
      .default(''),
    ...identityShape(locale),
    consent: consentField(locale),
  })
}

export const contactSchema = schemaByLocale(contactSchemaFor)

export type ContactRequest = z.infer<typeof contactSchema>

export function contactAttributes(request: ContactRequest): Record<string, string> {
  return request.name ? { FIRSTNAME: request.name } : {}
}

export function leadRecoveryRecord(request: ContactRequest) {
  return {
    name: request.name,
    email: request.email,
    projectType: request.projectType,
    locale: request.locale,
    messageLength: request.message.length,
  }
}
