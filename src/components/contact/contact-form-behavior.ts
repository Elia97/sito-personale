import { actions } from 'astro:actions'

import { createActionFormBinding } from '@/components/forms/action-submit'

import type { ContactRequest } from '@/lib/contact'
import { HONEYPOT_FIELD } from '@/lib/forms/honeypot'

import { showMessageSent } from './message-sent'

function field(data: FormData, name: string): string {
  return String(data.get(name) ?? '')
}

export const bindContactForm = createActionFormBinding({
  formSelector: '[data-contact-form]',
  buildPayload: (form) => {
    const data = new FormData(form)
    return {
      locale: form.dataset.locale ?? '',
      [HONEYPOT_FIELD]: field(data, HONEYPOT_FIELD),
      projectType: field(data, 'projectType') as ContactRequest['projectType'],
      audience: field(data, 'audience') as ContactRequest['audience'],
      timing: field(data, 'timing') as ContactRequest['timing'],
      message: field(data, 'message'),
      email: field(data, 'email'),
      name: field(data, 'name'),
      consent: (data.get('consent') === 'on') as true,
    }
  },
  submit: actions.contact,
  onSuccess: showMessageSent,
})
