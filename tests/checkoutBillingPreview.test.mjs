import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { getCheckoutBillingDetails } from '../src/features/cart/utils/checkoutValidation.mjs'

const billingFields = await readFile(new URL('../src/features/cart/components/CheckoutBillingFields.tsx', import.meta.url), 'utf8')
const shippingFields = await readFile(new URL('../src/features/cart/components/CheckoutShippingAddressFields.tsx', import.meta.url), 'utf8')
const billingStyles = await readFile(new URL('../src/features/cart/components/CheckoutBillingFields.css', import.meta.url), 'utf8')
const checkout = await readFile(new URL('../src/pages/Checkout.tsx', import.meta.url), 'utf8')

test('billing and delivery inputs are labelled and explicitly remain local preview data', () => {
  assert.match(billingFields, /aria-labelledby="checkout-billing-title"/)
  assert.match(billingFields, /Prototipo local: estos datos no se guardan ni se transmiten/)
  assert.match(billingFields, /Usar la dirección de envío para facturación/)
  assert.match(shippingFields, /aria-labelledby="checkout-shipping-address-title"/)
  assert.match(shippingFields, /Prototipo local: esta dirección no se guarda ni se transmite/)
  assert.match(checkout, /summary\.shipping\.id !== 'pickup'/)
  assert.match(checkout, /billingAddressSameAsShipping && summary\.shipping\.id !== 'pickup'/)
  const submittedOrder = checkout.match(/submitOrder\(\{([\s\S]*?)\}\)/)?.[1] ?? ''
  assert.match(submittedOrder, /customer,[\s\S]*items: normalizedItems/)
  assert.doesNotMatch(submittedOrder, /billingDetails|shippingAddress/)
  assert.doesNotMatch(billingFields, /localStorage|sessionStorage|fetch\(/)
  assert.doesNotMatch(shippingFields, /localStorage|sessionStorage|fetch\(/)
  assert.match(billingStyles, /grid-template-columns:\s*minmax\(0, 1fr\)/)
  assert.match(billingStyles, /min-height:\s*var\(--commerce-min-target, 44px\)/)
  assert.match(billingStyles, /@media \(min-width: 46rem\)/)
})

test('billing can reuse the delivery address without replacing the billing identity', () => {
  const billing = { type: 'business', personName: '', companyName: 'Empresa sintética', taxId: 'ID-SINTÉTICO', line1: 'Antigua', city: 'Antigua', province: 'Antigua', postalCode: '00000', country: 'ES' }
  const shipping = { line1: 'Calle de prueba 12', city: 'Barcelona', province: 'Barcelona', postalCode: '08013', country: 'España' }
  assert.deepEqual(getCheckoutBillingDetails(billing, shipping, true), {
    ...billing,
    ...shipping,
  })
  assert.equal(getCheckoutBillingDetails(billing, shipping, true).companyName, billing.companyName)
  assert.equal(getCheckoutBillingDetails(billing, shipping, true).taxId, billing.taxId)
})

test('pickup or a separate billing address preserves the entered billing address', () => {
  const billing = { type: 'personal', personName: 'Cliente sintético', companyName: '', taxId: '', line1: 'Facturación 4', city: 'Girona', province: 'Girona', postalCode: '17001', country: 'España' }
  const shipping = { line1: 'Envío 8', city: 'Barcelona', province: 'Barcelona', postalCode: '08013', country: 'España' }
  assert.equal(getCheckoutBillingDetails(billing, shipping, false), billing)
})
