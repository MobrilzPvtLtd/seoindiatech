import { collectFormSource } from '@/utils/formSource'

export const HONEYPOT_FIELD = 'website_url_confirm'

export function readHoneypotFromEvent(event) {
  const field = event?.currentTarget?.elements?.namedItem?.(HONEYPOT_FIELD)
  if (!field || typeof field.value !== 'string') return ''
  return field.value.trim()
}

export function buildContactSubmitBody(event, fields, formName, recaptchaToken) {
  return {
    ...fields,
    [HONEYPOT_FIELD]: readHoneypotFromEvent(event),
    recaptchaToken: recaptchaToken || '',
    source: collectFormSource(formName),
  }
}

export function stripSpamControlFields(body) {
  if (!body || typeof body !== 'object') return body
  const { recaptchaToken, [HONEYPOT_FIELD]: _honeypot, ...rest } = body
  return rest
}