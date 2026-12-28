import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const galleryFrame = await readFile(new URL('../src/features/products/product-gallery/ProductGalleryFrame.tsx', import.meta.url), 'utf8')

test('product gallery keeps its title, asset status, and description available to assistive technology', () => {
  assert.match(galleryFrame, /<article className="content-card product-gallery-frame">/)
  assert.match(galleryFrame, /<strong>\{title\}<\/strong>/)
  assert.match(galleryFrame, /<span>\{assetPresentation\.title\}<\/span>/)
  assert.match(galleryFrame, /<p>\{description\}<\/p>/)
  assert.match(galleryFrame, /<div aria-hidden="true" className="product-gallery-frame__visual"/)
  assert.doesNotMatch(galleryFrame, /<article[^>]*aria-hidden="true"/)
})
