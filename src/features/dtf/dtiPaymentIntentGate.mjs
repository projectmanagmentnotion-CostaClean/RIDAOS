export function canRequestDtiPaymentIntent({ paymentRequested, testMode }) {
  return paymentRequested === true && testMode === true
}
