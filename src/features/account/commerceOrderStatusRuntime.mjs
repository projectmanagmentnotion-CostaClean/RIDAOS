import { isPublicSupabaseKey } from '../../infrastructure/supabase/authRuntimeConfig.mjs'

const COMMERCE_QA_PROJECT_HOST = 'uzldkpnenmfjfwqfkhre.supabase.co'

function isAllowedCommerceOrderRuntimeUrl(value) {
  if (typeof value !== 'string' || value.trim() !== value || !value) return false
  try {
    const url = new URL(value)
    const local = url.protocol === 'http:'
      && ['localhost', '127.0.0.1'].includes(url.hostname)
      && url.port === '54321'
    const hostedQa = url.protocol === 'https:' && url.hostname === COMMERCE_QA_PROJECT_HOST
    return (local || hostedQa)
      && !url.username
      && !url.password
      && !url.search
      && !url.hash
      && ['', '/'].includes(url.pathname)
  } catch {
    return false
  }
}

export function resolveCommerceOrderStatusMode(value, authMode, supabaseUrl, anonKey) {
  if (value !== 'qa' || authMode !== 'supabase') return 'disabled'
  if (!isAllowedCommerceOrderRuntimeUrl(supabaseUrl) || !isPublicSupabaseKey(anonKey)) return 'disabled'
  return 'qa'
}

export function resolveCommerceArtworkDownloadMode(value, orderStatusMode) {
  return value === 'qa' && orderStatusMode === 'qa' ? 'qa' : 'disabled'
}

export function resolveCommerceArtworkAcceptanceMode(value, orderStatusMode) {
  return value === 'qa' && orderStatusMode === 'qa' ? 'qa' : 'disabled'
}
