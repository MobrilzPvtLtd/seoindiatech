import ReCAPTCHA from 'react-google-recaptcha'
import { RECAPTCHA_SITE_KEY } from '@/utils/recaptchaConfig'

export default function ContactRecaptcha({ onChange, className }) {
  if (!RECAPTCHA_SITE_KEY) return null
  return <ReCAPTCHA sitekey={RECAPTCHA_SITE_KEY} onChange={onChange} className={className} />
}