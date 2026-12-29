import { isAllowedSupabaseRuntimeUrl, isPublicSupabaseKey } from '../../infrastructure/supabase/authRuntimeConfig.mjs'

export function resolveCommerceOrderStatusMode(value, authMode, supabaseUrl, anonKey) {
  if (value !== 'qa' || authMode !== 'supabase') return 'disabled'
  if (!isAllowedSupabaseRuntimeUrl(supabaseUrl) || !isPublicSupabaseKey(anonKey)) return 'disabled'
  return 'qa'
}

export function resolveCommerceArtworkDownloadMode(value, orderStatusMode) {
  return value === 'qa' && orderStatusMode === 'qa' ? 'qa' : 'disabled'
}

export function resolveCommerceArtworkAcceptanceMode(value, orderStatusMode) {
  return value === 'qa' && orderStatusMode === 'qa' ? 'qa' : 'disabled'
}
