export type CommerceOrderStatusMode = 'disabled' | 'qa'
export function resolveCommerceOrderStatusMode(value: string | undefined, authMode: string, supabaseUrl: string | undefined, anonKey: string | undefined): CommerceOrderStatusMode
export function resolveCommerceArtworkDownloadMode(value: string | undefined, orderStatusMode: CommerceOrderStatusMode): CommerceOrderStatusMode
