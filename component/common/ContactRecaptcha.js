import ReCAPTCHA from 'react-google-recaptcha'
import { isRecaptchaConfigured, RECAPTCHA_SITE_KEY } from '@/utils/recaptchaConfig'

export default function ContactRecaptcha({ onChange, className }) {
  if (!isRecaptchaConfigured()) {
    if (process.env.NODE_ENV === 'development') {
      return (
        <p className="text-xs text-red-600" role="alert">
          reCAPTCHA site key missing. Set NEXT_PUBLIC_RECAPTCHA_SITE_KEY or RECAPTCHA_SITE_KEY in
          the environment.
        </p>
      )
    }
    return null
  }

  return <ReCAPTCHA sitekey={RECAPTCHA_SITE_KEY} onChange={onChange} className={className} />
}