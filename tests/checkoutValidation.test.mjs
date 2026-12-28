import assert from 'node:assert/strict'
import test from 'node:test'
import { getDtiArtworkAcceptanceError, getUnresolvedCheckoutShippingError, isValidDtiDeliveryAddress, validateCheckoutBillingDetails, validateCheckoutContact, validateCheckoutShippingAddress } from '../src/features/cart/utils/checkoutValidation.mjs'

test('checkout requires customer name, valid email, and phone', () => {
  assert.deepEqual(validateCheckoutContact({ name: '', email: '', phone: '' }), {
    name: 'Introduce el nombre del cliente.',
    email: 'Introduce un email de contacto.',
    phone: 'Introduce un telefono de contacto.',
  })
  assert.deepEqual(validateCheckoutContact({ name: 'Ada Lovelace', email: 'ada@example.test', phone: '+34 600 000 000' }), {})
  assert.equal(validateCheckoutContact({ name: 'Ada', email: 'invalid', phone: '1' }).email, 'Introduce un email válido.')
})

test('DTI delivery requires street, municipality, province and a five-digit postal code', () => {
  assert.equal(isValidDtiDeliveryAddress({ line1: '', city: '', province: '', postalCode: '' }), false)
  assert.equal(isValidDtiDeliveryAddress({ line1: 'Carrer d’Aragó 423', city: 'Barcelona', province: 'Barcelona', postalCode: '08013' }), true)
  assert.equal(isValidDtiDeliveryAddress({ line1: 'Carrer d’Aragó 423', city: 'Barcelona', province: 'Barcelona', postalCode: '8013' }), false)
})

test('DTI test-order submission requires explicit client artwork acceptance', () => {
  assert.match(getDtiArtworkAcceptanceError(false), /Confirma que el archivo/)
  assert.equal(getDtiArtworkAcceptanceError(true), '')
})

test('checkout blocks any cart whose delivery still needs a quote', () => {
  assert.match(getUnresolvedCheckoutShippingError({ requiresQuote: true }), /No se registrará un pedido ni se iniciará un pago/)
  assert.equal(getUnresolvedCheckoutShippingError({ requiresQuote: false }), '')
  assert.equal(getUnresolvedCheckoutShippingError(undefined), '')
})

test('checkout validates individual or business billing details', () => {
  const base = { type: 'personal', personName: '', companyName: '', taxId: '', line1: 'Calle Uno', city: 'Barcelona', province: 'Barcelona', postalCode: '08013', country: 'España' }
  assert.equal(validateCheckoutBillingDetails(base).billing, 'Introduce el nombre para facturación particular.')
  assert.deepEqual(validateCheckoutBillingDetails({ ...base, personName: 'Cliente de prueba' }), {})
  assert.equal(validateCheckoutBillingDetails({ ...base, type: 'business' }).billing, 'Introduce la razón social para facturación de empresa.')
  assert.equal(validateCheckoutBillingDetails({ ...base, type: 'business', companyName: 'Empresa de prueba' }).billing, 'Introduce el identificador fiscal de la empresa.')
  assert.deepEqual(validateCheckoutBillingDetails({ ...base, type: 'business', companyName: 'Empresa de prueba', taxId: 'ID-DE-PRUEBA' }), {})
  assert.match(validateCheckoutBillingDetails({ ...base, personName: 'Cliente de prueba', line1: '' }).billing, /dirección de facturación/)
})

test('generic delivery address validation requires all address components', () => {
  assert.deepEqual(validateCheckoutShippingAddress({ line1: '', city: '', province: '', postalCode: '', country: '' }), { shipping: 'Completa la dirección de envío.' })
  assert.deepEqual(validateCheckoutShippingAddress({ line1: 'Calle Uno', city: 'Barcelona', province: 'Barcelona', postalCode: '08013', country: 'España' }), {})
})
