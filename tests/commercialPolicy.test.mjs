import assert from 'node:assert/strict'
import test from 'node:test'
import { createServer } from 'vite'

test('only DTI can purchase directly and every other catalog entry requests a quote', async () => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  try {
    const { catalogEntries } = await server.ssrLoadModule('/src/catalog/registry/catalogRegistry.ts')
    const { getCatalogPricingResult } = await server.ssrLoadModule('/src/catalog/adapters/catalogPricingAdapter.ts')
    assert.ok(catalogEntries.some((entry) => entry.category === 'dtf' && entry.purchaseMode === 'direct'))
    for (const entry of catalogEntries.filter((item) => item.category !== 'dtf')) {
      assert.equal(entry.purchaseMode, 'quote', entry.id)
      assert.equal(entry.pricingMode, 'quote', entry.id)
      assert.equal(entry.cta.type, 'request_quote', entry.id)
      assert.ok(!entry.catalogGroups?.includes('direct'), entry.id)
      const estimate = getCatalogPricingResult(entry, { quantity: '100', area: '10' })
      assert.equal(estimate.canAddToCart, false, entry.id)
      assert.equal(estimate.total, 0, entry.id)
    }
  } finally {
    await server.close()
  }
})
