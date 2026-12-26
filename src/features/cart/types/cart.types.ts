import type { CartItem } from '../../../types/ecommerce'

export type ShippingMethodId = 'pickup' | 'standard' | 'express'

export type ShippingMethod = {
  id: ShippingMethodId
  label: string
  description: string
  price: number
  eta: string
  vatIncluded?: boolean
  includedPrice?: number
  taxablePrice?: number
}

export type CartRecommendation = {
  id: string
  title: string
  description: string
  href: string
  priceLabel: string
  tag: string
}

export type CartSummary = {
  items: CartItem[]
  itemCount: number
  lineCount: number
  subtotal: number
  shipping: ShippingMethod
  taxes: number
  total: number
}
