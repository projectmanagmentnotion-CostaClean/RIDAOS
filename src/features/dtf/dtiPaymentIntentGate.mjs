export function canRequestDtiPaymentIntent({ paymentRequested, modeConfigured, mode }) {
  return paymentRequested === true && modeConfigured === true && (mode === 'test' || mode === 'live')
}
