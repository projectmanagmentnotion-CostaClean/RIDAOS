export function sanitizePersistedCartState<TEntry extends {
  id: string
  name: string
  route: string
  configuratorFields: Array<{ key: string; type: string; options?: Array<{ value: string }> }>
}>(state: unknown, catalogEntries?: TEntry[]): {
  items: Array<Record<string, unknown>>
  couponCode: string
  shippingMethod: 'pickup' | 'standard' | 'express'
}
