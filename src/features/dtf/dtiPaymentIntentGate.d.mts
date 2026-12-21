export type DtiStripeMode = 'test' | 'live'
export function canRequestDtiPaymentIntent(input: {
  paymentRequested: boolean
  modeConfigured: boolean
  mode: DtiStripeMode | undefined
}): boolean
