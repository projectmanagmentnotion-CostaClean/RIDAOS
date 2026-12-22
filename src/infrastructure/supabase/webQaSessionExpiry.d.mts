export function withWebQaSessionExpiry<T extends object>(session: T, nowSeconds?: number): (T & { expires_at: number }) | null
