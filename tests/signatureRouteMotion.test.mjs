import test from 'node:test'
import assert from 'node:assert/strict'
import { shouldUseSignatureRouteMotion } from '../src/lib/signatureRouteMotion.mjs'

test('signature reveal is reserved for distinct editorial and commercial routes', () => {
  assert.equal(shouldUseSignatureRouteMotion('home', 'productRotulacion'), true)
  assert.equal(shouldUseSignatureRouteMotion('servicePpf', 'serviceWrapping'), true)
  assert.equal(shouldUseSignatureRouteMotion('home', 'home'), false)
})

test('signature reveal never intercepts checkout, DTI, quote, account, or admin journeys', () => {
  for (const route of ['dtf', 'catalogoDti', 'checkout', 'carrito', 'presupuesto', 'contacto', 'miCuenta', 'adminOrders']) {
    assert.equal(shouldUseSignatureRouteMotion('home', route), false, route)
    assert.equal(shouldUseSignatureRouteMotion(route, 'catalogo'), false, route)
  }
})

test('signature reveal honors reduced motion and same-route history updates', () => {
  assert.equal(shouldUseSignatureRouteMotion('home', 'catalogo', true), false)
  assert.equal(shouldUseSignatureRouteMotion('catalogo', 'catalogo', false), false)
})
