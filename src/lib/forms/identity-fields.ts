import { z } from 'astro/zod'

import { emailField } from '@/lib/forms/form-fields'

import { useTranslations } from '@/i18n/translate'

export function identityShape(locale: string) {
  const t = useTranslations(locale)
  return {
    email: emailField(locale),
    name: z
      .string()
      .trim()
      .max(100, { error: t('forms.error.nameTooLong') })
      .default(''),
  }
}
