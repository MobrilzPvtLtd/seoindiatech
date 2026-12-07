/**
 * Public site key - set at build time via next.config env from Netlify:
 * NEXT_PUBLIC_RECAPTCHA_SITE_KEY or RECAPTCHA_SITE_KEY
 */
export const RECAPTCHA_SITE_KEY = (process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '').trim()

export function isRecaptchaConfigured() {
  return RECAPTCHA_SITE_KEY.length > 0
}