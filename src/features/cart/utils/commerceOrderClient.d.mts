import type { CartItem } from '../../../types/ecommerce'
import type { ShippingMethodId } from '../types/cart.types'

export type CommerceOrderResponse = {
  orderId: string
  status: 'awaiting_artwork'
  paymentStatus: 'unpaid'
  totalCents: number
  currency: 'EUR'
  paymentEligible: false
  idempotentReplay: boolean
  guestAccessToken?: string
}

export function createCommerceOrderClient(config: {
  supabaseUrl: string
  anonKey: string
  fetchImpl?: typeof fetch
}): {
  submitOrder(input: {
    items: CartItem[]
    customer: { name: string; email: string; phone: string }
    billing: Record<string, unknown>
    shippingMethod: Extract<ShippingMethodId, 'pickup' | 'standard'>
    shippingAddress: Record<string, string> | null
    termsAccepted: boolean
    privacyAcknowledged: boolean
    termsVersion: string
    privacyNoticeVersion: string
    idempotencyKey: string
    guestRecoveryKey?: string
    authorization?: string
    couponApplied?: boolean
  }): Promise<CommerceOrderResponse>
}

export function createCommerceGuestRecoveryKey(cryptoImpl?: Crypto): string
