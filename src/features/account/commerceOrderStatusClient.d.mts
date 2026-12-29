export type CommerceArtworkVersionSummary = {
  versionId: string
  version: number
  format: 'PNG' | 'PDF' | 'AI' | 'PSD' | 'SVG' | 'CDR'
  validation: 'passed' | 'manual_review'
  uploadedAt: string
  acceptedAt: string | null
}

type CommerceOrderLineBase = {
  lineKey: string
  quantity: number
  totalCents: number
  preparationWorkingDays: number | null
  status: string
  artworkVersions: CommerceArtworkVersionSummary[]
}

export type CommerceOrderLineSummary = CommerceOrderLineBase & (
  | { productId: 'dtf-metro'; configuration: { meters: number; adaptationRequested?: boolean } }
  | { productId: 'pegatina-sin-laminar'; configuration: Record<string, string | number | boolean> }
)

export type CommerceOrderSummary = {
  orderId: string
  createdAt: string
  status: string
  paymentStatus: string
  currency: 'EUR'
  totalCents: number
  shippingMethod: 'pickup' | 'standard'
  shippingCents: number
  lines: CommerceOrderLineSummary[]
}

export function createCommerceOrderStatusClient(config: {
  supabaseUrl: string
  anonKey: string
  fetchImpl?: typeof fetch
}): {
  listOrders(input: { authorization: string }): Promise<CommerceOrderSummary[]>
  getOrder(input: { orderId: string; guestAccessToken: string } | { orderId: string; authorization: string }): Promise<CommerceOrderSummary>
}
