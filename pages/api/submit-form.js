import { sendContactFormEmail } from "../../utils/sendEmail";
import { HONEYPOT_FIELD, stripSpamControlFields } from "../../utils/formSubmit";
import { checkFormSubmitRateLimit } from "../../utils/formRateLimit";
import { verifyRecaptchaToken } from "../../utils/verifyRecaptcha";
import fs from "fs";
import path from "path";

function headerValue(req, name) {
  const value = req.headers[name]
  if (Array.isArray(value)) return value[0] || ''
  return typeof value === 'string' ? value : ''
}

function firstForwardedIp(forwardedFor) {
  if (!forwardedFor) return ''
  return forwardedFor.split(',')[0].trim()
}

function collectRequestMeta(req) {
  const cfCountry = headerValue(req, 'cf-ipcountry')
  const forwardedFor = headerValue(req, 'x-forwarded-for')

  return {
    ip:
      headerValue(req, 'cf-connecting-ip') ||
      headerValue(req, 'x-nf-client-connection-ip') ||
      firstForwardedIp(forwardedFor),
    country: cfCountry || headerValue(req, 'x-country'),
    city: headerValue(req, 'cf-ipcity'),
    region: headerValue(req, 'cf-region'),
    forwardedFor,
    cfRay: headerValue(req, 'cf-ray'),
    userAgent: headerValue(req, 'user-agent'),
    acceptLanguage: headerValue(req, 'accept-language'),
    httpReferer: headerValue(req, 'referer'),
    origin: headerValue(req, 'origin'),
    requestId: headerValue(req, 'x-nf-request-id'),
  }
}

function normalizeBody(reqBody) {
  if (reqBody && typeof reqBody === 'object' && reqBody.data && typeof reqBody.data === 'object') {
    return reqBody.data
  }
  if (reqBody && typeof reqBody === 'object') {
    return reqBody
  }
  return {}
}

function saveSubmissionLocally(body, subdir = '') {
  try {
    const dir = path.join(process.cwd(), 'submissions', subdir);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${Date.now()}.json`);
    fs.writeFileSync(file, JSON.stringify(body, null, 2));
    console.log('Submission saved locally:', file);
    return true;
  } catch (err) {
    console.error('Failed to save submission locally:', err);
    return false;
  }
}

function silentSuccess(res) {
  return res.status(200).json({ success: true, message: 'Form submitted successfully' });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Use POST to submit the form' });
  }

  try {
    const requestMeta = collectRequestMeta(req)
    const rawBody = normalizeBody(req.body)
    const honeypot = typeof rawBody[HONEYPOT_FIELD] === 'string' ? rawBody[HONEYPOT_FIELD].trim() : ''
    const recaptchaToken = typeof rawBody.recaptchaToken === 'string' ? rawBody.recaptchaToken : ''

    if (honeypot) {
      console.warn('Form submission blocked: honeypot filled', {
        ip: requestMeta.ip,
        form: rawBody.source?.formName,
      })
      saveSubmissionLocally(
        { blocked: 'honeypot', requestMeta, source: rawBody.source },
        'blocked'
      )
      return silentSuccess(res)
    }

    const rate = checkFormSubmitRateLimit(requestMeta.ip)
    if (!rate.allowed) {
      console.warn('Form submission rate limited', { ip: requestMeta.ip })
      res.setHeader('Retry-After', String(rate.retryAfterSec))
      return res.status(429).json({ message: 'Too many submissions. Please try again later.' })
    }

    const captcha = await verifyRecaptchaToken(recaptchaToken, requestMeta.ip)
    if (!captcha.ok) {
      console.warn('Form submission blocked: recaptcha failed', {
        ip: requestMeta.ip,
        error: captcha.error,
      })
      return res.status(400).json({ message: 'Captcha verification failed. Please try again.' })
    }

    const body = stripSpamControlFields(rawBody)
    body.requestMeta = requestMeta

    saveSubmissionLocally(body);

    try {
      await sendContactFormEmail(body);
      console.log('Contact form emails sent successfully');
    } catch (emailError) {
      console.error('Error sending confirmation emails:', emailError);
    }

    return res.status(200).json({ success: true, message: 'Form submitted successfully' });
  } catch (error) {
    console.error('Error in /api/submit-form:', error);
    return res.status(500).json({
      message: 'Error submitting form',
      error: error.message,
    });
  }
}