import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const checkoutSource = await readFile(new URL('../src/pages/Checkout.tsx', import.meta.url), 'utf8')
const checkoutCss = await readFile(new URL('../src/pages/DtiCartCheckout.css', import.meta.url), 'utf8')
const checkoutRail = await readFile(new URL('../src/features/cart/components/CheckoutStepRail.tsx', import.meta.url), 'utf8')
const checkoutContent = await readFile(new URL('../src/content/pricingContent.ts', import.meta.url), 'utf8')
const checkoutMock = await readFile(new URL('../src/features/cart/data/checkoutMock.ts', import.meta.url), 'utf8')

test('checkout keeps the current step action visible on small screens without covering the safe area', () => {
  assert.match(checkoutSource, /className=\{`page checkout-page\$\{dtiOnly/)
  assert.match(checkoutSource, /step !== 'success' \? ' checkout-page--action-visible' : ''/)
  assert.match(checkoutCss, /@media \(max-width: 760px\)[\s\S]*?\.checkout-page \.form-actions\s*\{[\s\S]*?position:\s*sticky;[\s\S]*?bottom:\s*0;[\s\S]*?env\(safe-area-inset-bottom\)/)
})

test('checkout progress is consistent and compact on mobile while retaining step labels for assistive technology', () => {
  assert.match(checkoutContent, /heroTitle: 'Revisa tu pedido paso a paso\.'/)
  assert.match(checkoutMock, /\{ id: 'success', label: 'Finalizado' \}/)
  assert.match(checkoutRail, /role="group" aria-label=\{`Progreso del checkout\. Paso/)
  assert.match(checkoutRail, /checkout-step-rail__current/)
  assert.match(checkoutCss, /\.checkout-page \.checkout-step-rail\s*\{[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/)
  assert.match(checkoutCss, /\.checkout-page \.checkout-step__label\s*\{[\s\S]*?clip:\s*rect\(0,\s*0,\s*0,\s*0\)/)
  assert.match(checkoutSource, /Vista local de prueba: los datos y la referencia del archivo quedan en este navegador\./)
})

