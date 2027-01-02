const QA_PROJECT_HOST = 'uzldkpnenmfjfwqfkhre.supabase.co'
const WEB_QA_PROJECT_HOST = 'hwkkuhsbizcqsakxahyk.supabase.co'
const COMMERCE_V2_PREVIEW_BRANCH = 'feat/ridaos-commerce-v2'

export function resolveSupabaseRuntimeConfig({
  supabaseUrl,
  anonKey,
  webQaSupabaseUrl,
  webQaAnonKey,
  vercelEnvironment,
  gitBranch,
} = {}) {
  if (vercelEnvironment === 'preview' && gitBranch === COMMERCE_V2_PREVIEW_BRANCH) {
    return createPublicRuntimeConfig(webQaSupabaseUrl, webQaAnonKey)
  }

  return createPublicRuntimeConfig(supabaseUrl, anonKey)
}

function createPublicRuntimeConfig(url, anonKey) {
  if (!isAllowedSupabaseRuntimeUrl(url) || !isPublicSupabaseKey(anonKey)) {
    return Object.freeze({ url: undefined, anonKey: undefined })
  }
  return Object.freeze({ url, anonKey })
}

export function resolveBrowserAuthMode(value, supabaseUrl, anonKey) {
  if (value !== 'supabase') return 'none'
  return isAllowedSupabaseRuntimeUrl(supabaseUrl) && isPublicSupabaseKey(anonKey)
    ? 'supabase'
    : 'none'
}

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

export function resolveCustomerAuthMethodsMode(value, authMode, supabaseUrl, anonKey) {
  if (value !== 'qa' || authMode !== 'supabase' || !isPublicSupabaseKey(anonKey)) return 'disabled'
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

export function buildCustomerAuthRedirectUrl(origin, methodsMode, authMode, supabaseUrl, anonKey) {
  if (resolveCustomerAuthMethodsMode(methodsMode, authMode, supabaseUrl, anonKey) !== 'qa') {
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
