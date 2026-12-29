import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const checkoutSource = await readFile(new URL('../src/pages/Checkout.tsx', import.meta.url), 'utf8')
const checkoutCss = await readFile(new URL('../src/pages/DtiCartCheckout.css', import.meta.url), 'utf8')

test('checkout keeps the current step action visible on small screens without covering the safe area', () => {
  assert.match(checkoutSource, /className=\{`page checkout-page\$\{dtiOnly/)
  assert.match(checkoutSource, /step !== 'success' \? ' checkout-page--action-visible' : ''/)
  assert.match(checkoutCss, /@media \(max-width: 760px\)[\s\S]*?\.checkout-page \.form-actions\s*\{[\s\S]*?position:\s*sticky;[\s\S]*?bottom:\s*0;[\s\S]*?env\(safe-area-inset-bottom\)/)
})

