import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  Mail,
  MessageCircle,
  Phone,
  UserRound,
  X,
} from 'lucide-react'
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { useFormTracking } from '@/hooks/useFormTracking'
import FormSourceFields from '@/component/common/FormSourceFields'
import FormHoneypot from '@/component/common/FormHoneypot'
import ContactRecaptcha from '@/component/common/ContactRecaptcha'
import { buildContactSubmitBody } from '@/utils/formSubmit'
import Image from 'next/image'
import styles from './WelcomeOfferModal.module.css'

const toastContainerId = 'welcome-offer-modal'

export default function WelcomeOfferModal() {
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [privacyAgreed, setPrivacyAgreed] = useState(false)
  const [recaptcha, setRecaptcha] = useState(null)
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    message: '',
  })
  const dialogRef = useRef(null)
  const { onFormInteraction, trackSubmitSuccess, trackSubmitError } = useFormTracking({
    formName: 'welcome_offer_contact_form',
    formType: 'contact',
  })

  useEffect(() => {
    let timer
    const scheduleOpen = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setIsOpen(true), 3000)
    }

    scheduleOpen()
    window.addEventListener('pageshow', scheduleOpen)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pageshow', scheduleOpen)
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.focus()

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closeModal()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const closeModal = () => {
    setIsOpen(false)
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const isFormValid = () => (
    form.fullName.trim() !== '' &&
    form.email.trim() !== '' &&
    form.phone.trim() !== '' &&
    form.message.trim() !== '' &&
    privacyAgreed &&
    recaptcha !== null
  )

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/submit-form', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          buildContactSubmitBody(event, form, 'welcome_offer_contact_form', recaptcha)
        ),
      })

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}))
        throw new Error(payload.message || 'Form submission failed')
      }

      await response.json()
      trackSubmitSuccess()
      toast.success('Message Sent Successfully!', { containerId: toastContainerId })
      setForm({ fullName: '', email: '', phone: '', message: '' })
      setPrivacyAgreed(false)
      setRecaptcha(null)
    } catch (error) {
      trackSubmitError()
      toast.error(error.message || 'Something went wrong. Please try again.', {
        containerId: toastContainerId,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div
      className={styles.backdrop}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeModal()
      }}
    >
      <ToastContainer containerId={toastContainerId} style={{ zIndex: 11001 }} />
      <section
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label="Black Friday special offers and enquiry form"
        tabIndex={-1}
      >
        <button className={styles.closeButton} type="button" onClick={closeModal} aria-label="Close offer">
          <X size={25} aria-hidden="true" />
        </button>

        <div className={styles.promotion}>
          <Image
            src="/images/blackfriday.png"
            alt="Black Friday offers: four extra months free on SEO and 20% off website and mobile app development"
            width={1243}
            height={1288}
            priority
            className={`${styles.promoImage} ${styles.desktopPromoImage}`}
          />
          <Image
            src="/images/black-friday-banner.jpg"
            alt="Black Friday special offers from SEO India Tech"
            width={1555}
            height={768}
            className={`${styles.promoImage} ${styles.mobilePromoImage}`}
          />
        </div>

        <div className={styles.formPanel}>
          <form className={styles.form} action="/api/submit-form" onSubmit={handleSubmit} onFocus={onFormInteraction}>
            <FormHoneypot />
            <FormSourceFields formName="welcome_offer_contact_form" />
            <div className={styles.field}>
              <label htmlFor="welcome-full-name">Full name <span>*</span></label>
              <div className={styles.inputWrap}>
                <UserRound aria-hidden="true" />
                <input
                  id="welcome-full-name"
                  name="fullName"
                  type="text"
                  placeholder="Your name"
                  autoComplete="name"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="welcome-email">Email address <span>*</span></label>
              <div className={styles.inputWrap}>
                <Mail aria-hidden="true" />
                <input
                  id="welcome-email"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className={styles.field}>
              <label htmlFor="welcome-phone">Phone number <span>*</span></label>
              <div className={styles.inputWrap}>
                <Phone aria-hidden="true" />
                <input
                  id="welcome-phone"
                  name="phone"
                  type="tel"
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className={`${styles.field} ${styles.requirementField}`}>
              <label htmlFor="welcome-message">Your requirement <span>*</span></label>
              <div className={`${styles.inputWrap} ${styles.textareaWrap}`}>
                <MessageCircle aria-hidden="true" />
                <textarea
                  id="welcome-message"
                  name="message"
                  placeholder="Briefly tell us about your project..."
                  value={form.message}
                  onChange={handleChange}
                  rows={2}
                  maxLength={180}
                  required
                />
              </div>
              <span className={styles.characterCount}>{form.message.length} / 180</span>
            </div>

            <label className={styles.privacyAgreement}>
              <input
                type="checkbox"
                checked={privacyAgreed}
                onChange={(event) => setPrivacyAgreed(event.target.checked)}
                required
              />
              <span>
                I agree to the <a href="/privacy-policy">Privacy Policy</a>
              </span>
            </label>

            <ContactRecaptcha onChange={setRecaptcha} />

            <button className={styles.submitButton} type="submit" disabled={!isFormValid() || isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Get My Offer'}
              {!isSubmitting && <ArrowRight size={22} aria-hidden="true" />}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
