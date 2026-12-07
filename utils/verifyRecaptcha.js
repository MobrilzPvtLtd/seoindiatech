export async function verifyRecaptchaToken(token, remoteIp) {
  const secret = process.env.RECAPTCHA_SECRET_KEY?.trim()
  if (!secret) {
    if (process.env.NODE_ENV === 'development') {
      return { ok: true, skipped: true }
    }
    return { ok: false, error: 'recaptcha_not_configured' }
  }

  if (!token || typeof token !== 'string') {
    return { ok: false, error: 'missing_token' }
  }

  const params = new URLSearchParams({
    secret,
    response: token,
  })
  if (remoteIp) params.set('remoteip', remoteIp)

  const response = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  })

  const data = await response.json()
  if (data.success === true) {
    return { ok: true }
  }

  const error = Array.isArray(data['error-codes']) ? data['error-codes'][0] : 'verification_failed'
  return { ok: false, error }
}