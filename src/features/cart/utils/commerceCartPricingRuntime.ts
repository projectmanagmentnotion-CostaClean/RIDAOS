import { createCommerceCartPricingClient } from './commerceCartPricingClient.mjs'
import { isAllowedCommercePricingRuntimeUrl } from './commerceCartPricingRuntimeConfig.mjs'

const env = import.meta.env as ImportMetaEnv & {
  VITE_COMMERCE_SUPABASE_URL?: string
  VITE_COMMERCE_SUPABASE_ANON_KEY?: string
}

let cachedClient: ReturnType<typeof createCommerceCartPricingClient> | null = null
let initialized = false

/** Optional read-only Commerce pricing client. It is disabled unless both public variables exist. */
export function getOptionalCommerceCartPricingClient() {
  if (initialized) return cachedClient
  const supabaseUrl = env.VITE_COMMERCE_SUPABASE_URL?.trim()
  const anonKey = env.VITE_COMMERCE_SUPABASE_ANON_KEY?.trim()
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
