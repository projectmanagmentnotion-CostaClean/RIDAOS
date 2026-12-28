import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const checkoutSource = await readFile(new URL('../src/pages/Checkout.tsx', import.meta.url), 'utf8')

test('checkout summary identifies the selected delivery method and its preparation estimate', () => {
  assert.match(checkoutSource, /activeSummary\.shipping\.label/)
  assert.match(checkoutSource, /activeSummary\.shipping\.description/)
  assert.match(checkoutSource, /activeSummary\.shipping\.eta/)
  assert.match(checkoutSource, /checkout-shipping-summary/)
})
