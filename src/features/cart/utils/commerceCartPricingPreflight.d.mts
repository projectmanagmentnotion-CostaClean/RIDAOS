import type { CartItem } from '../../../types/ecommerce'
import type { CommerceCartPricingResponse } from './commerceCartPricingClient.mjs'

export function verifyCommerceCartPricingBeforeLocalOrder(input: {
  client: { priceCart(items: CartItem[], shippingMethod: 'pickup' | 'standard'): Promise<CommerceCartPricingResponse> } | null
  items: CartItem[]
  shippingMethod: string
  expectedTotalCents: number
  couponApplied?: boolean
}): Promise<{ status: 'not_configured' | 'unsupported' } | { status: 'verified'; totalCents: number }>
