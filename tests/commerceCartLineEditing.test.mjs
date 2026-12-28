import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const cartPage = await readFile(new URL('../src/pages/Carrito.tsx', import.meta.url), 'utf8')
const cartLine = await readFile(new URL('../src/features/cart/components/CartLineItem.tsx', import.meta.url), 'utf8')
const cartDrawer = await readFile(new URL('../src/features/cart/components/CartDrawer.tsx', import.meta.url), 'utf8')
const productDetail = await readFile(new URL('../src/features/products/product-detail/hooks/useProductDetailState.ts', import.meta.url), 'utf8')

test('cart edit action records the selected line before navigating to its product configurator', () => {
  assert.match(cartPage, /const beginEditingItem = useCartStore\(\(state\) => state\.beginEditingItem\)/)
  assert.match(cartPage, /onEdit=\{\(\) => beginEditingItem\(item\.id\)\}/)
  assert.match(cartDrawer, /onEdit=\{\(\) => \{\s*beginEditingItem\(item\.id\)\s*onOpenChange\(false\)/)
  assert.match(cartLine, /href=\{reviewHref\} onClick=\{onEdit\}>Editar configuración/)
  assert.match(productDetail, /state\.items\.find\(\(item\) => item\.id === state\.editingItemId\)/)
  assert.match(productDetail, /replaceItem\(editingThisItem\.id,\s*\{/)
})
