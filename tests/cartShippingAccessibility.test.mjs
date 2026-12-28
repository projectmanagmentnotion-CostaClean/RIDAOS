import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const source = await readFile(new URL('../src/features/cart/components/CartSummaryPanel.tsx', import.meta.url), 'utf8')

test('shipping choices expose the currently selected delivery method to assistive technology', () => {
  assert.match(source, /aria-pressed=\{summary\.shipping\.id === method\.id\}/)
  assert.match(source, /className=\{`shipping-option\$\{summary\.shipping\.id === method\.id \? ' is-active' : ''\}`\}/)
})
