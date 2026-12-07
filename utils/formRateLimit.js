const WINDOW_MS = 15 * 60 * 1000

function maxPerWindow() {
  const parsed = Number.parseInt(process.env.FORM_SUBMIT_RATE_LIMIT_MAX || '8', 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 8
}

const store = globalThis.__sitFormSubmitRateLimit ??= new Map()

export function checkFormSubmitRateLimit(ip) {
  if (!ip) return { allowed: true }

  const now = Date.now()
  let entry = store.get(ip)
  if (!entry || now - entry.start > WINDOW_MS) {
    entry = { start: now, count: 0 }
  }

  entry.count += 1
  store.set(ip, entry)

  if (entry.count > maxPerWindow()) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.start + WINDOW_MS - now) / 1000)),
    }
  }

  return { allowed: true }
}