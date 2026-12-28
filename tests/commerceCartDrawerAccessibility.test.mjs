import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const drawer = await readFile(new URL('../src/features/cart/components/CartDrawer.tsx', import.meta.url), 'utf8')
const navigation = await readFile(new URL('../src/features/navigation/PremiumNavBar.tsx', import.meta.url), 'utf8')

test('cart drawer uses a labelled native modal and focuses its close action when opened', () => {
  assert.match(drawer, /<dialog[\s\S]*?aria-describedby="commerce-cart-description"[\s\S]*?aria-labelledby="commerce-cart-title"/)
  assert.match(drawer, /dialog\.showModal\(\)[\s\S]*?closeButtonRef\.current\?\.focus\(\)/)
  assert.match(drawer, /onCancel=\{\(\) => onOpenChange\(false\)\}/)
  assert.match(drawer, /onClose=\{\(\) => onOpenChange\(false\)\}/)
  assert.match(drawer, /event\.target === event\.currentTarget\) onOpenChange\(false\)/)
})

test('cart trigger exposes its dialog target and expanded state', () => {
  assert.match(navigation, /aria-controls="commerce-cart-drawer"/)
  assert.match(navigation, /aria-expanded=\{cartOpen\}/)
  assert.match(navigation, /aria-haspopup="dialog"/)
})
