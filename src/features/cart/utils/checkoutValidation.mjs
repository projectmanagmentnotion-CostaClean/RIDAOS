export function validateCheckoutContact(customer) {
  const errors = {}
  if (!customer.name.trim()) errors.name = 'Introduce el nombre del cliente.'
  if (!customer.email.trim()) errors.email = 'Introduce un email de contacto.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) errors.email = 'Introduce un email válido.'
  if (!customer.phone.trim()) errors.phone = 'Introduce un telefono de contacto.'
  return errors
}

export function isValidDtiDeliveryAddress(address) {
  return Boolean(
    address.line1.trim()
    && address.city.trim()
    && address.province.trim()
    && /^\d{5}$/.test(address.postalCode),
  )
}

export function getDtiArtworkAcceptanceError(accepted) {
  return accepted ? '' : 'Confirma que el archivo corresponde a tu diseño antes de crear el pedido.'
}

export function getUnresolvedCheckoutShippingError(shipping) {
  return shipping?.requiresQuote === true
    ? 'La entrega de esta cesta mixta debe confirmarse antes de continuar. No se registrará un pedido ni se iniciará un pago.'
    : ''
}

export function getCheckoutBillingDetails(billingDetails, shippingAddress, useShippingAddress) {
  if (!useShippingAddress) return billingDetails
  return {
    ...billingDetails,
    line1: shippingAddress.line1,
    city: shippingAddress.city,
    province: shippingAddress.province,
    postalCode: shippingAddress.postalCode,
    country: shippingAddress.country,
  }
}

export function validateCheckoutBillingDetails(details) {
  const errors = {}
  if (details.type === 'business') {
    if (!details.companyName.trim()) errors.billing = 'Introduce la razón social para facturación de empresa.'
    else if (!details.taxId.trim()) errors.billing = 'Introduce el identificador fiscal de la empresa.'
  } else if (!details.personName.trim()) {
    errors.billing = 'Introduce el nombre para facturación particular.'
  }
  if (!details.line1.trim() || !details.city.trim() || !details.province.trim() || !details.postalCode.trim() || !details.country.trim()) {
    errors.billing ??= 'Completa la dirección de facturación.'
  }
  return errors
}

export function validateCheckoutShippingAddress(address) {
  return address.line1.trim() && address.city.trim() && address.province.trim() && address.postalCode.trim() && address.country.trim()
    ? {}
    : { shipping: 'Completa la dirección de envío.' }
}
