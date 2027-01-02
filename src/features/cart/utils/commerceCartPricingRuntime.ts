import { createCommerceCartPricingClient } from './commerceCartPricingClient.mjs'
import { isAllowedCommercePricingRuntimeUrl } from './commerceCartPricingRuntimeConfig.mjs'

let cachedClient: ReturnType<typeof createCommerceCartPricingClient> | null = null
let initialized = false

/** Optional read-only Commerce pricing client. It is disabled unless both public variables exist. */
export function getOptionalCommerceCartPricingClient() {
  if (initialized) return cachedClient
  const supabaseUrl = import.meta.env.VITE_COMMERCE_SUPABASE_URL?.trim()
  const anonKey = import.meta.env.VITE_COMMERCE_SUPABASE_ANON_KEY?.trim()
  if (!supabaseUrl && !anonKey) {
    initialized = true
    return null
  }
  if (!supabaseUrl || !anonKey) throw new Error('La comprobación de precios de Commerce no está configurada por completo.')
  if (!isAllowedCommercePricingRuntimeUrl(supabaseUrl)) {
    throw new Error('La comprobación de precios solo puede apuntar a Supabase DTI QA o a Supabase local.')
  }
  cachedClient = createCommerceCartPricingClient({ supabaseUrl, anonKey })
  initialized = true
  return cachedClient
}
