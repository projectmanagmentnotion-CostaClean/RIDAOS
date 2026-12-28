const SUPPORTED_PRODUCTS = new Set(['dtf-metro', 'pegatina-sin-laminar'])

/** Verify a server price only for supported product/fulfilment rules; this never creates an order or payment. */
export async function verifyCommerceCartPricingBeforeLocalOrder({ client, items, shippingMethod, expectedTotalCents, couponApplied = false }) {
  if (!client) return { status: 'not_configured' }
  if (couponApplied || !['pickup', 'standard'].includes(shippingMethod)
    || !Array.isArray(items) || items.some((item) => !SUPPORTED_PRODUCTS.has(item.catalogEntryId))) {
    return { status: 'unsupported' }
  }
  if (!Number.isSafeInteger(expectedTotalCents) || expectedTotalCents < 0) {
    throw new TypeError('El resumen local de la cesta no tiene un total válido para contrastar.')
  }

  const result = await client.priceCart(items, shippingMethod)
  if (!result.finalTotalKnown || result.totalCents === null) {
    throw new Error('El servidor indica que falta confirmar un presupuesto o la entrega. No se guardó la prueba local.')
  }
  if (result.totalCents !== expectedTotalCents) {
    throw new Error('El total calculado por el servidor no coincide con la cesta. Actualiza la configuración antes de continuar.')
  }
  return { status: 'verified', totalCents: result.totalCents }
}
