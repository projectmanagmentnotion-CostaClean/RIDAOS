import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import {
  clearCommerceArtworkFiles,
  forgetCommerceArtwork,
  getCommerceArtwork,
  rememberCommerceArtwork,
} from '../src/features/cart/utils/commerceArtworkFiles.mjs'

test('catalog artwork stays in memory across product navigation and is removed with its cart line', () => {
  clearCommerceArtworkFiles()
  const file = { name: 'artwork.png', size: 128, type: 'image/png' }
  rememberCommerceArtwork('sticker-line', file)
  assert.equal(getCommerceArtwork('sticker-line'), file)
  forgetCommerceArtwork('sticker-line')
  assert.equal(getCommerceArtwork('sticker-line'), null)
})

test('clearing the cart removes all retained artwork file references', () => {
  clearCommerceArtworkFiles()
  rememberCommerceArtwork('line-a', { name: 'a.png' })
  rememberCommerceArtwork('line-b', { name: 'b.pdf' })
  clearCommerceArtworkFiles()
  assert.equal(getCommerceArtwork('line-a'), null)
  assert.equal(getCommerceArtwork('line-b'), null)
})

test('required artwork without an in-memory file is blocked before generic checkout', async () => {
  const source = await readFile(new URL('../src/pages/Checkout.tsx', import.meta.url), 'utf8')
  assert.match(source, /requiredUploadIds\.has\(item\.catalogEntryId \?\? ''\) && !getCommerceArtwork\(item\.id\)/)
  assert.match(source, /Los archivos no se guardan al recargar la página/)
})

test('product configurator and cart lifecycle wire files into and out of the memory registry', async () => {
  const [configurator, cartStore] = await Promise.all([
    readFile(new URL('../src/features/products/product-detail/hooks/useProductDetailState.ts', import.meta.url), 'utf8'),
    readFile(new URL('../src/store/useCartStore.ts', import.meta.url), 'utf8'),
  ])
  assert.match(configurator, /rememberCommerceArtwork\(nextItem\.id, selectedFile\)/)
  assert.match(cartStore, /forgetCommerceArtwork\(id\)/)
  assert.match(cartStore, /clearCommerceArtworkFiles\(\)/)
})
