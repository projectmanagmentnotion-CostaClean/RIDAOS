export type CommerceTransactionalTemplateKey =
  | 'order_received'
  | 'artwork_received'
  | 'artwork_review'
  | 'artwork_approved'
  | 'quote_ready'
  | 'payment_confirmed'
  | 'production_started'
  | 'order_dispatched'
  | 'ready_for_pickup'
  | 'order_picked_up'
  | 'thank_you'

export function renderCommerceTransactionalDraft(input: {
  templateKey: CommerceTransactionalTemplateKey
  displayName?: string
  orderReference?: string
  stateLabel?: string
}): Readonly<{
  category: 'transactional'
  requiresMarketingConsent: false
  sendable: false
  requiresServerEvent: true
  templateKey: CommerceTransactionalTemplateKey
  subject: string
  text: string
  html: string
}>

export const commerceTransactionalTemplateKeys: readonly CommerceTransactionalTemplateKey[]
