export type StickerPackQuantity = 100 | 200 | 300 | 500 | 1000 | 1500 | 2000
export type StickerPricingResult = {
  currency: 'EUR'
  breakdown: string[]
  warnings: string[]
  canAddToCart: boolean
  quoteRequired?: boolean
  subtotal: number
  total: number
  totalCents: number
  unitPrice?: number
  unitLabel?: string
  vatIncluded: true
  pricingPresentation: 'sticker-fixed-pack'
  pricingLabel: string
  validationMessage?: string
}
export const STICKER_PACK_PRICES_CENTS: Readonly<Record<StickerPackQuantity, number>>
export const STICKER_PACK_OPTIONS: ReadonlyArray<Readonly<{ value: string; label: string }>>
export function calculateStickerPricing(config?: Record<string, string | boolean | number>, productId?: string): StickerPricingResult
