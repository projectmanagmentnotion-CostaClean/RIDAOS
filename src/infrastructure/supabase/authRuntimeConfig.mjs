const QA_PROJECT_HOST = 'uzldkpnenmfjfwqfkhre.supabase.co'
const WEB_QA_PROJECT_HOST = 'hwkkuhsbizcqsakxahyk.supabase.co'

export function isAllowedSupabaseRuntimeUrl(value) {
  if (typeof value !== 'string' || value.trim() !== value || !value) return false
  try {
    const url = new URL(value)
    const local = url.protocol === 'http:'
      && ['localhost', '127.0.0.1'].includes(url.hostname)
      && url.port === '54321'
    const qa = url.protocol === 'https:' && [QA_PROJECT_HOST, WEB_QA_PROJECT_HOST].includes(url.hostname)
    return (local || qa)
      && !url.username
      && !url.password
      && !url.search
      && !url.hash
      && ['', '/'].includes(url.pathname)
  } catch {
    return false
  }
}

export function resolveCustomerAuthMethodsMode(value, authMode, supabaseUrl) {
  if (value !== 'qa' || authMode !== 'supabase' || typeof supabaseUrl !== 'string') return 'disabled'
  try {
    const url = new URL(supabaseUrl)
    const isWebQa = url.protocol === 'https:' && url.hostname === WEB_QA_PROJECT_HOST
      && !url.username && !url.password && !url.search && !url.hash
      && ['', '/'].includes(url.pathname)
    return isWebQa ? 'qa' : 'disabled'
  } catch {
    return 'disabled'
  }
}

export function buildCustomerAuthRedirectUrl(origin, methodsMode, authMode, supabaseUrl) {
  if (resolveCustomerAuthMethodsMode(methodsMode, authMode, supabaseUrl) !== 'qa') {
    throw new Error('Customer authentication redirects are disabled outside Web QA.')
  }
  let base
  try {
    base = new URL(origin)
  } catch {
    throw new Error('Customer authentication requires a valid application origin.')
  }
  const localHttp = base.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(base.hostname)
  if (base.protocol !== 'https:' && !localHttp) throw new Error('Customer authentication requires HTTPS.')
  if (base.username || base.password || base.search || base.hash || !['', '/'].includes(base.pathname)) {
    throw new Error('Customer authentication requires the exact application origin.')
  }
  return new URL('/#/mi-cuenta', base.origin).toString()
}

function decodeJwtPayload(token) {
  try {
    const payload = token.split('.')[1]
    if (!payload) return null
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=')
    return JSON.parse(atob(padded))
  } catch {
    return null
  }
}

export function isPublicSupabaseKey(value) {
  if (typeof value !== 'string' || !value.trim() || value !== value.trim()) return false
  if (value.startsWith('sb_secret_')) return false
  if (value.startsWith('sb_publishable_')) return true
  const payload = decodeJwtPayload(value)
  return payload?.role === 'anon'
}
