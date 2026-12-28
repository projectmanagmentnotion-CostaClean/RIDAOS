type CommercePricingLine = {
  id: string
  catalogEntryId?: string
  lineQuantity?: number
  configuration: {
    meters?: number
    adaptationRequested?: boolean
    options?: Record<string, string>
  }
  pricing?: unknown
  artwork?: unknown
}

export function buildCommerceCartPricingRequest(
  items: CommercePricingLine[],
  shippingMethod: 'pickup' | 'standard',
): {
  shippingMethod: 'pickup' | 'standard'
  items: Array<{
    lineId: string
    lineQuantity: number
    productId: 'dtf-metro' | 'pegatina-sin-laminar'
    configuration: Record<string, unknown>
  }>
}
