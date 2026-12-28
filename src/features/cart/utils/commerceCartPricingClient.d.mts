import type { CartItem } from '../../../types/ecommerce'
import type { ShippingMethodId } from '../types/cart.types'

export type CommerceCartPricingResponse = {
  currency: 'EUR'
  vatIncluded: true
  lines: Array<Record<string, unknown>>
  productSubtotalCents: number
  shippingQuoteRequired: boolean
  shippingCents: number | null
  dispatchAfterAllLinesReady: boolean
  quoteRequired: boolean
  finalTotalKnown: boolean
  totalCents: number | null
  paymentEligible: false
  blockers: string[]
}

export function createCommerceCartPricingClient(config: {
  supabaseUrl: string
  anonKey: string
  fetchImpl?: typeof fetch
}): {
  priceCart(items: CartItem[], shippingMethod: Extract<ShippingMethodId, 'pickup' | 'standard'>): Promise<CommerceCartPricingResponse>
}
