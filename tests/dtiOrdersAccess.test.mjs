import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const endpoint = await readFile(new URL('../supabase/functions/dti-orders/index.ts', import.meta.url), 'utf8')
const rls = await readFile(new URL('../supabase/migrations/20261124150448_dti_restrict_direct_client_rls.sql', import.meta.url), 'utf8')
const adaptationMigration = await readFile(new URL('../supabase/migrations/20261130172150_dti_adaptation_brief_consent.sql', import.meta.url), 'utf8')

test('DTI order lookup remains scoped to the requested order and its verified owner', () => {
  assert.match(endpoint, /\.eq\('id', orderId\)\.maybeSingle\(\)/)
  assert.match(endpoint, /authData\.user && order\.owner_id === authData\.user\.id/)
  assert.match(endpoint, /order\.owner_id === null && guestToken/)
  assert.match(endpoint, /sha256Hex\(guestToken\) === order\.guest_access_token_hash/)
  assert.match(endpoint, /if \(!allowed\) return reply\(request, \{ error: 'forbidden' \}, 403\)/)
})

test('customer order response exposes artwork metadata only, never a private storage URL', () => {
  assert.match(endpoint, /versionId: latestArtwork\.id, version: latestArtwork\.version_number, fileName: latestArtwork\.original_file_name/)
  assert.match(endpoint, /format: latestArtwork\.format, sizeBytes: latestArtwork\.file_size_bytes/)
  assert.doesNotMatch(endpoint, /createSignedUrl|storage_path|signedUrl/)
})

test('direct client RLS restrictions stay in place for DTI operational tables', () => {
  for (const table of ['dti_orders', 'dti_adaptation_quotes', 'dti_artwork_files', 'dti_artwork_versions', 'dti_order_events', 'dti_payment_attempts']) {
    assert.match(rls, new RegExp(`on public\\.${table}[\\s\\S]*?using \\(false\\)[\\s\\S]*?with check \\(false\\)`, 'i'), `${table} should remain blocked to direct client access`)
  }
})

test('adaptation brief requires consent, is idempotent, and is returned only on an authorized order lookup', () => {
  assert.match(endpoint, /adaptationBrief\.length < 10 \|\| adaptationBrief\.length > 2000 \|\| !adaptationConsent/)
  assert.match(endpoint, /adaptationBrief, adaptationConsent/)
  assert.match(endpoint, /p_adaptation_brief: totals\.adaptationRequested \? adaptationBrief : null/)
  assert.match(endpoint, /p_adaptation_consent: totals\.adaptationRequested \? adaptationConsent : false/)
  assert.match(endpoint, /adaptationBrief: order\.adaptation_brief, adaptationConsentAt: order\.adaptation_consent_at/)
  assert.match(adaptationMigration, /length\(v_adaptation_brief\) not between 10 and 2000/)
  assert.match(adaptationMigration, /case when p_adaptation_requested then 'dti-adaptation-brief-v1' else null end/)
  assert.match(adaptationMigration, /revoke all on function public\.dti_create_order[\s\S]*?from public, anon, authenticated/i)
})
