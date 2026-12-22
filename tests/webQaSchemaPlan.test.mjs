import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const schema = readFileSync(new URL('../supabase/schema/004_web_qa_shared_cms_customer_access.sql', import.meta.url), 'utf8')
const tables = [
  'web_customer_profiles',
  'web_content_documents',
  'web_content_revisions',
  'web_catalog_entries',
  'web_customer_order_links',
]

test('Web QA schema draft enables RLS and revokes direct defaults on every table', () => {
  assert.match(schema, /NOT applied to any project/i)
  for (const table of tables) {
    assert.match(schema, new RegExp(`alter table public\\.${table} enable row level security`, 'i'))
    assert.match(schema, new RegExp(`revoke all on table public\\.${table} from anon, authenticated`, 'i'))
  }
})

test('customer data is scoped by auth.uid and order links are read-only to customers', () => {
  assert.match(schema, /references auth\.users\(id\) on delete cascade/i)
  assert.match(schema, /\(select auth\.uid\(\)\) = user_id/i)
  assert.match(schema, /\(select auth\.uid\(\)\) = customer_user_id/i)
  assert.match(schema, /grant select on table public\.web_customer_order_links to authenticated/i)
  assert.doesNotMatch(schema, /grant[^;]*\b(insert|update|delete)\b[^;]*web_customer_order_links/i)
})

test('staff authority comes from trusted app_metadata and editors cannot publish drafts', () => {
  assert.match(schema, /auth\.jwt\(\) -> 'app_metadata' -> 'ridaos_web_roles'/i)
  assert.match(schema, /status = 'draft' and public\.ridaos_web_has_staff_role\('content_editor'\)/i)
  assert.match(schema, /web_content_admin_delete[\s\S]*?ridaos_web_has_staff_role\('admin'\)/i)
  assert.match(schema, /using \([\s\S]*?\)\s+with check \([\s\S]*?\)/i)
  assert.doesNotMatch(schema, /security\s+definer/i)
})

test('catalog metadata cannot become a duplicate pricing, payment, stock or ERP system', () => {
  assert.match(schema, /Editorial presentation only; never stores price, inventory or payment terms/i)
  assert.match(schema, /source_system text not null check \(source_system = 'dti'\)/i)
  const catalogColumns = schema.match(/create table public\.web_catalog_entries \(([\s\S]*?)\n\);/i)?.[1]
  assert.ok(catalogColumns)
  assert.doesNotMatch(catalogColumns, /price|inventory|payment|invoice|stock/i)
  assert.doesNotMatch(schema, /create table public\.web_orders\b/i)
})
