import { resolveCommerceArtworkAcceptanceMode, resolveCommerceArtworkDownloadMode, resolveCommerceOrderStatusMode } from '../features/account/commerceOrderStatusRuntime.mjs'
import { resolveBrowserAuthMode, resolveCustomerAuthMethodsMode } from '../infrastructure/supabase/authRuntimeConfig.mjs'
import { supabaseRuntimeConfig } from '../infrastructure/supabase/supabaseRuntimeConfig'

export type DataMode = 'mock' | 'supabase'
export type AuthMode = 'none' | 'supabase'
export type PaymentsMode = 'disabled' | 'stripe'
export type AdminMode = 'mock' | 'supabase'
export type CommerceOrderStatusMode = 'disabled' | 'qa'
export type CommerceArtworkDownloadMode = 'disabled' | 'qa'
export type CommerceArtworkAcceptanceMode = 'disabled' | 'qa'

type RuntimeConfig = {
  dataMode: DataMode
  authMode: AuthMode
  customerAuthMethodsMode: 'disabled' | 'qa'
  paymentsMode: PaymentsMode
  adminMode: AdminMode
  commerceOrderStatusMode: CommerceOrderStatusMode
  commerceArtworkDownloadMode: CommerceArtworkDownloadMode
  commerceArtworkAcceptanceMode: CommerceArtworkAcceptanceMode
}

function resolveDataMode(value: string | undefined): DataMode {
  return value === 'supabase' ? 'supabase' : 'mock'
}

function resolvePaymentsMode(value: string | undefined): PaymentsMode {
  return value === 'stripe' ? 'stripe' : 'disabled'
}

function resolveAdminMode(value: string | undefined): AdminMode {
  return value === 'supabase' ? 'supabase' : 'mock'
}

const authMode = resolveBrowserAuthMode(
  import.meta.env.VITE_RIDAOS_AUTH_MODE,
  supabaseRuntimeConfig.url,
  supabaseRuntimeConfig.anonKey,
)
const customerAuthMethodsMode = resolveCustomerAuthMethodsMode(
  import.meta.env.VITE_RIDAOS_AUTH_METHODS_MODE,
  authMode,
  supabaseRuntimeConfig.url,
  supabaseRuntimeConfig.anonKey,
)
const commerceOrderStatusMode = resolveCommerceOrderStatusMode(
  import.meta.env.VITE_RIDAOS_COMMERCE_ORDER_STATUS_MODE,
  authMode,
  supabaseRuntimeConfig.url,
  supabaseRuntimeConfig.anonKey,
)

export const runtimeConfig: RuntimeConfig = {
  dataMode: resolveDataMode(import.meta.env.VITE_RIDAOS_DATA_MODE),
  authMode,
  customerAuthMethodsMode,
  paymentsMode: resolvePaymentsMode(import.meta.env.VITE_RIDAOS_PAYMENTS_MODE),
  adminMode: resolveAdminMode(import.meta.env.VITE_RIDAOS_ADMIN_MODE),
  commerceOrderStatusMode,
  commerceArtworkDownloadMode: resolveCommerceArtworkDownloadMode(
    import.meta.env.VITE_RIDAOS_COMMERCE_ARTWORK_DOWNLOAD_MODE,
    commerceOrderStatusMode,
  ),
  commerceArtworkAcceptanceMode: resolveCommerceArtworkAcceptanceMode(
    import.meta.env.VITE_RIDAOS_COMMERCE_ARTWORK_ACCEPTANCE_MODE,
    commerceOrderStatusMode,
  ),
}
