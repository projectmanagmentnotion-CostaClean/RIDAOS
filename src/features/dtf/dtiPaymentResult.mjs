const messageForError = (error) => typeof error?.message === 'string' && error.message.trim()
  ? error.message
  : 'Stripe no pudo confirmar el intento de pago.'

export function getDtiPaymentResultMessage(result) {
  if (result?.error) return { kind: 'error', message: messageForError(result.error) }

  switch (result?.paymentIntent?.status) {
    case 'succeeded':
      return {
        kind: 'succeeded',
        message: 'Stripe confirmó el pago. El pedido solo aparecerá pagado cuando el webhook de prueba confirme el importe y la moneda.',
      }
    case 'processing':
      return {
        kind: 'processing',
        message: 'Stripe está procesando el intento. El pedido seguirá pendiente hasta que el webhook de prueba confirme el importe y la moneda.',
      }
    case 'requires_action':
      return {
        kind: 'requires_action',
        message: 'Stripe requiere una acción adicional para este método de pago. Sigue las indicaciones del formulario.',
      }
    case 'requires_payment_method':
      return {
        kind: 'not_confirmed',
        message: 'Stripe no confirmó el pago. Revisa el método de pago; el pedido sigue pendiente.',
      }
    case 'canceled':
      return {
        kind: 'not_confirmed',
        message: 'El intento de pago fue cancelado. El pedido sigue pendiente.',
      }
    default:
      return {
        kind: 'not_confirmed',
        message: 'Stripe no devolvió una confirmación verificable. El pedido sigue pendiente.',
      }
  }
}
