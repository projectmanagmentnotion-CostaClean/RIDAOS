/** @param {{ paymentRequested: boolean; modeConfigured: boolean; mode: 'test' | 'live' | undefined }} options */
export function canRequestDtiPaymentIntent({ paymentRequested, modeConfigured, mode }) {
  return paymentRequested === true && modeConfigured === true && (mode === 'test' || mode === 'live')
}
