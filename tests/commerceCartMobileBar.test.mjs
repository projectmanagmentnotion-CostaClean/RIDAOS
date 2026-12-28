import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const cartSource = await readFile(new URL('../src/pages/Carrito.tsx', import.meta.url), 'utf8')
const styles = await readFile(new URL('../src/pages/DtiCartCheckout.css', import.meta.url), 'utf8')

test('mobile cart summary is shared by DTI and the general catalogue with honest total labels', () => {
  assert.match(cartSource, /items\.length > 0 \? <div className="commerce-cart-mobile-bar"/)
  assert.match(cartSource, /dtiOnly \? 'TOTAL · IVA INCLUIDO' : 'TOTAL ESTIMADO'/)
  assert.match(cartSource, /aria-label="Total del pedido y acceso al checkout"/)
})

test('mobile cart summary clears content and safe-area space and respects reduced motion', () => {
  assert.match(styles, /@media \(max-width: 760px\)[\s\S]*\.commerce-cart-page--has-items\s*\{\s*padding-bottom:\s*calc\(96px \+ env\(safe-area-inset-bottom\)\)/)
  assert.match(styles, /\.commerce-cart-mobile-bar\s*\{[\s\S]*position:\s*fixed[\s\S]*padding:\s*12px 16px calc\(12px \+ env\(safe-area-inset-bottom\)\)/)
  assert.match(styles, /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.commerce-cart-mobile-bar/)
})
