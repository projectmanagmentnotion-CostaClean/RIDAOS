export function isAllowedSupabaseRuntimeUrl(value: unknown): boolean
export function isPublicSupabaseKey(value: unknown): boolean
export function resolveCustomerAuthMethodsMode(value: string | undefined, authMode: string, supabaseUrl: string | undefined): 'disabled' | 'qa'
export function buildCustomerAuthRedirectUrl(origin: string, methodsMode: string, authMode: string, supabaseUrl: string | undefined): string
