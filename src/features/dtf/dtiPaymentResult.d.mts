export type DtiPaymentResultMessage = {
  kind: 'error' | 'succeeded' | 'processing' | 'requires_action' | 'not_confirmed'
  message: string
}

export function getDtiPaymentResultMessage(result: {
  error?: { message?: string }
  paymentIntent?: { status?: string }
} | null | undefined): DtiPaymentResultMessage
