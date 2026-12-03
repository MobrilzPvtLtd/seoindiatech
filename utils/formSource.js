const STORAGE_KEY = 'sit_form_source'

export const SOURCE_FIELDS = [
  ['formName', 'source_form'],
  ['pageUrl', 'source_page'],
  ['referrer', 'source_referrer'],
  ['landingPage', 'source_landing_page'],
  ['landingReferrer', 'source_landing_referrer'],
  ['utm_source', 'utm_source'],
  ['utm_medium', 'utm_medium'],
  ['utm_campaign', 'utm_campaign'],
  ['utm_term', 'utm_term'],
  ['utm_content', 'utm_content'],
  ['gclid', 'gclid'],
  ['fbclid', 'fbclid'],
  ['msclkid', 'msclkid'],
]

const EMPTY_SOURCE = Object.fromEntries(SOURCE_FIELDS.map(([key]) => [key, '']))

function readStoredSource() {
  try {
    const parsed = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '{}')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function queryValue(params, key) {
  return params.get(key) || ''
}

export function rememberLandingSource() {
  if (typeof window === 'undefined') return
  try {
    if (sessionStorage.getItem(STORAGE_KEY)) return
    const params = new URLSearchParams(window.location.search)
    const source = {
      landingPage: window.location.href,
      landingReferrer: document.referrer || '',
      utm_source: queryValue(params, 'utm_source'),
      utm_medium: queryValue(params, 'utm_medium'),
      utm_campaign: queryValue(params, 'utm_campaign'),
      utm_term: queryValue(params, 'utm_term'),
      utm_content: queryValue(params, 'utm_content'),
      gclid: queryValue(params, 'gclid'),
      fbclid: queryValue(params, 'fbclid'),
      msclkid: queryValue(params, 'msclkid'),
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(source))
  } catch {
    // sessionStorage can be blocked in private browsing
  }
}

export function collectFormSource(formName) {
  if (typeof window === 'undefined') {
    return { ...EMPTY_SOURCE, formName: formName || '' }
  }

  const stored = readStoredSource()
  const params = new URLSearchParams(window.location.search)
  const firstTouch = (key) => queryValue(params, key) || stored[key] || ''

  return {
    formName: formName || '',
    pageUrl: window.location.href,
    referrer: document.referrer || '',
    landingPage: stored.landingPage || window.location.href,
    landingReferrer: stored.landingReferrer || document.referrer || '',
    utm_source: firstTouch('utm_source'),
    utm_medium: firstTouch('utm_medium'),
    utm_campaign: firstTouch('utm_campaign'),
    utm_term: firstTouch('utm_term'),
    utm_content: firstTouch('utm_content'),
    gclid: firstTouch('gclid'),
    fbclid: firstTouch('fbclid'),
    msclkid: firstTouch('msclkid'),
  }
}

export function withFormSource(payload, formName) {
  return { ...payload, source: collectFormSource(formName) }
}
