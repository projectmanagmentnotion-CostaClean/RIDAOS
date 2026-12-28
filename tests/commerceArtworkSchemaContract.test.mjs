import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const migration = await readFile(new URL('../supabase/migrations/20261228130000_commerce_artwork_ownership_v1.sql', import.meta.url), 'utf8')
const edgeFunction = await readFile(new URL('../supabase/functions/commerce-artwork/index.ts', import.meta.url), 'utf8')
const config = await readFile(new URL('../supabase/config.toml', import.meta.url), 'utf8')

test('Commerce artwork schema remains additive and depends on the existing private artwork bucket', () => {
  assert.match(migration, /where id = 'dti-artwork' and public = false and file_size_limit >= 20971520/)
  assert.match(migration, /references public\.commerce_order_lines\(id\) on delete cascade/)
  assert.match(migration, /storage_path text not null unique check \(storage_path ~ '\^commerce\//)
  assert.match(migration, /alter table public\.commerce_order_artwork_versions enable row level security/)
  assert.match(migration, /alter table public\.commerce_order_artwork_events enable row level security/)
  assert.match(migration, /revoke all on public\.commerce_order_artwork_versions, public\.commerce_order_artwork_events from public, anon, authenticated/)
  assert.match(migration, /grant select, insert, update, delete on public\.commerce_order_artwork_versions, public\.commerce_order_artwork_events to service_role/)
  assert.doesNotMatch(migration, /create policy/i)
  assert.doesNotMatch(migration, /payment_intent|stripe|paid/i)
})

test('Commerce artwork Edge Function keeps privileged storage access server-side and fails closed', () => {
  assert.match(edgeFunction, /COMMERCE_ARTWORK_UPLOAD_ENABLED'\) === 'true'/)
  assert.match(edgeFunction, /admin\.storage\.from\('dti-artwork'\)\.upload/)
  assert.match(edgeFunction, /upsert: false/)
  assert.match(edgeFunction, /authClient\.auth\.getUser\(\)/)
  assert.match(edgeFunction, /guest_token_hash/)
  assert.match(edgeFunction, /COMMERCE_ALLOWED_ORIGINS/)
  assert.match(config, /\[functions\.commerce-artwork\]\s*verify_jwt = false/)
})
