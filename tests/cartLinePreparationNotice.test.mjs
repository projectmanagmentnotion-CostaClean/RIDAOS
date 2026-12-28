import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import { getCartLinePreparationNotice } from '../src/features/cart/utils/cartLinePreparationNotice.mjs'

const lineSource = await readFile(new URL('../src/features/cart/components/CartLineItem.tsx', import.meta.url), 'utf8')
const checkoutSource = await readFile(new URL('../src/pages/Checkout.tsx', import.meta.url), 'utf8')

test('DTI preparation estimates follow the approved meter bands', () => {
  assert.equal(getCartLinePreparationNotice({ productName: 'DTI Innuro por metro', productType: 'dtf', configuration: { meters: 5 } }), '48 horas laborables de preparación')
  assert.equal(getCartLinePreparationNotice({ productName: 'DTI Innuro por metro', productType: 'dtf', configuration: { meters: 7 } }), '3 días laborables de preparación')
  assert.equal(getCartLinePreparationNotice({ productName: 'DTI Innuro por metro', productType: 'dtf', configuration: { meters: 10 } }), '3 días laborables de preparación')
  assert.equal(getCartLinePreparationNotice({ productName: 'DTI Innuro por metro', productType: 'dtf', configuration: { meters: 11 } }), 'plazo de preparación bajo consulta')
})

test('Sticker Lab uses its approved preparation estimate', () => {
  assert.equal(getCartLinePreparationNotice({ catalogEntryId: 'pegatina-sin-laminar', configuration: {} }), '48 horas laborables de preparación')
})

test('unknown products do not receive an invented preparation estimate', () => {
  assert.equal(getCartLinePreparationNotice({ catalogEntryId: 'producto-futuro', configuration: {} }), null)
  assert.equal(getCartLinePreparationNotice({ productName: 'DTI Innuro por metro', productType: 'dtf', configuration: { meters: 0 } }), null)
})

test('cart and checkout render preparation per line and keep payment and file checks separate', () => {
  assert.match(lineSource, /Preparación de esta línea: \{preparationNotice\}/)
  assert.match(checkoutSource, /Preparación de esta línea: \{preparationNotice\}/)
  assert.match(lineSource, /Empieza según el corte de las 18:30 Europe\/Madrid, tras validar el archivo y confirmar el pago/)
  assert.match(lineSource, /El transporte se suma aparte/)
})
