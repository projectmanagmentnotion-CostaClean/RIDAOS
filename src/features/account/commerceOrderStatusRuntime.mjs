import { isAllowedSupabaseRuntimeUrl, isPublicSupabaseKey } from '../../infrastructure/supabase/authRuntimeConfig.mjs'

export function resolveCommerceOrderStatusMode(value, authMode, supabaseUrl, anonKey) {
  if (value !== 'qa' || authMode !== 'supabase') return 'disabled'
  if (!isAllowedSupabaseRuntimeUrl(supabaseUrl) || !isPublicSupabaseKey(anonKey)) return 'disabled'
  return 'qa'
}
