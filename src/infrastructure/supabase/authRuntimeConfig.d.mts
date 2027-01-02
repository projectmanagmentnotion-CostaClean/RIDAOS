export function isAllowedSupabaseRuntimeUrl(value: unknown): boolean
export function isPublicSupabaseKey(value: unknown): boolean
export function resolveBrowserAuthMode(value: string | undefined, supabaseUrl: string | undefined, anonKey: string | undefined): 'none' | 'supabase'
export function resolveCustomerAuthMethodsMode(value: string | undefined, authMode: string, supabaseUrl: string | undefined, anonKey: string | undefined): 'disabled' | 'qa'
export function buildCustomerAuthRedirectUrl(origin: string, methodsMode: string, authMode: string, supabaseUrl: string | undefined, anonKey: string | undefined): string
export function resolveSupabaseRuntimeConfig(input?: {
  supabaseUrl?: string
  anonKey?: string
  webQaSupabaseUrl?: string
  webQaAnonKey?: string
  vercelEnvironment?: string
  gitBranch?: string
}): Readonly<{ url?: string; anonKey?: string }>
