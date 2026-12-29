import { resolveCommerceArtworkAcceptanceMode, resolveCommerceArtworkDownloadMode, resolveCommerceOrderStatusMode } from '../features/account/commerceOrderStatusRuntime.mjs'
import { resolveCustomerAuthMethodsMode } from '../infrastructure/supabase/authRuntimeConfig.mjs'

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

const env = import.meta.env as ImportMetaEnv & {
  VITE_RIDAOS_DATA_MODE?: string
  VITE_RIDAOS_AUTH_MODE?: string
  VITE_RIDAOS_AUTH_METHODS_MODE?: string
  VITE_RIDAOS_PAYMENTS_MODE?: string
  VITE_RIDAOS_ADMIN_MODE?: string
  VITE_RIDAOS_COMMERCE_ORDER_STATUS_MODE?: string
  VITE_RIDAOS_COMMERCE_ARTWORK_DOWNLOAD_MODE?: string
  VITE_RIDAOS_COMMERCE_ARTWORK_ACCEPTANCE_MODE?: string
  VITE_SUPABASE_URL?: string
  VITE_SUPABASE_ANON_KEY?: string
}

function resolveDataMode(value: string | undefined): DataMode {
  return value === 'supabase' ? 'supabase' : 'mock'
}

function resolveAuthMode(value: string | undefined): AuthMode {
  return value === 'supabase' ? 'supabase' : 'none'
}

function resolvePaymentsMode(value: string | undefined): PaymentsMode {
  return value === 'stripe' ? 'stripe' : 'disabled'
}

function resolveAdminMode(value: string | undefined): AdminMode {
  return value === 'supabase' ? 'supabase' : 'mock'
}

const authMode = resolveAuthMode(env.VITE_RIDAOS_AUTH_MODE)
const customerAuthMethodsMode = resolveCustomerAuthMethodsMode(
  env.VITE_RIDAOS_AUTH_METHODS_MODE,
  authMode,
  env.VITE_SUPABASE_URL,
)
const commerceOrderStatusMode = resolveCommerceOrderStatusMode(
  env.VITE_RIDAOS_COMMERCE_ORDER_STATUS_MODE,
  authMode,
  env.VITE_SUPABASE_URL,
  env.VITE_SUPABASE_ANON_KEY,
)

export const runtimeConfig: RuntimeConfig = {
  dataMode: resolveDataMode(env.VITE_RIDAOS_DATA_MODE),
  authMode,
  customerAuthMethodsMode,
  paymentsMode: resolvePaymentsMode(env.VITE_RIDAOS_PAYMENTS_MODE),
  adminMode: resolveAdminMode(env.VITE_RIDAOS_ADMIN_MODE),
  commerceOrderStatusMode,
  commerceArtworkDownloadMode: resolveCommerceArtworkDownloadMode(
    env.VITE_RIDAOS_COMMERCE_ARTWORK_DOWNLOAD_MODE,
    commerceOrderStatusMode,
  ),
  commerceArtworkAcceptanceMode: resolveCommerceArtworkAcceptanceMode(
    env.VITE_RIDAOS_COMMERCE_ARTWORK_ACCEPTANCE_MODE,
    commerceOrderStatusMode,
  ),
}
