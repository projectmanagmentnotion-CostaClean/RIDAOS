import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const edgeFunction = await readFile(new URL('../supabase/functions/commerce-order-status/index.ts', import.meta.url), 'utf8')
const handler = await readFile(new URL('../supabase/functions/_shared/commerceOrderStatusHandler.mjs', import.meta.url), 'utf8')
const config = await readFile(new URL('../supabase/config.toml', import.meta.url), 'utf8')

test('Commerce order status reads only owner-scoped order summaries through the service adapter', () => {
  assert.match(edgeFunction, /\.eq\('owner_id', ownerId\)/)
  assert.match(edgeFunction, /\.eq\('id', orderId\)\.maybeSingle\(\)/)
  assert.match(edgeFunction, /\.in\('order_id', orderIds\)/)
  assert.match(edgeFunction, /\.eq\('order_line_id', lineId\)/)
  assert.doesNotMatch(edgeFunction, /\.insert\(|\.update\(|\.delete\(|\.storage\./)
  assert.doesNotMatch(handler, /storagePath|storage_path|customer_email|billing_snapshot|shipping_address_snapshot|guest_token_hash:/)
  assert.match(config, /\[functions\.commerce-order-status\]\s*verify_jwt = false/)
})

test('Commerce order status handler permits only GET/OPTIONS and keeps response data private and bounded', () => {
  assert.match(handler, /'GET, OPTIONS'/)
  assert.match(handler, /'order_access_required'/)
  assert.match(handler, /orders.length > 20/)
  assert.match(handler, /requestedOrderId && lineIds.length \? await getArtworkVersionsForLines\(lineIds, 10\) : \[\]/)
  assert.match(handler, /'cache-control': 'no-store'/)
  assert.doesNotMatch(handler, /signedUrl|createSignedUrl|paymentIntent|stripe/i)
})
