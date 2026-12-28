import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const migrationPath = new URL('../supabase/migrations/20261228120000_commerce_orders_v1.sql', import.meta.url)
const configPath = new URL('../supabase/config.toml', import.meta.url)

test('Commerce order migration is additive, service-role-only, and keeps payment unpaid', async () => {
  const sql = await readFile(migrationPath, 'utf8')
  assert.match(sql, /create table public\.commerce_orders/i)
  assert.match(sql, /create table public\.commerce_order_lines/i)
  assert.doesNotMatch(sql, /alter table public\.dti_orders/i)
  assert.match(sql, /alter table public\.commerce_orders enable row level security/i)
  assert.match(sql, /alter table public\.commerce_order_lines enable row level security/i)
  assert.match(sql, /revoke all on public\.commerce_orders, public\.commerce_order_lines from public, anon, authenticated/i)
  assert.match(sql, /grant execute on function public\.commerce_create_order\(jsonb, jsonb\) to service_role/i)
  assert.match(sql, /pg_advisory_xact_lock/i)
  assert.match(sql, /'awaiting_artwork', 'unpaid'/i)
})

test('Commerce order Edge Function is locally configured to enforce its own guest authentication', async () => {
  const config = await readFile(configPath, 'utf8')
  assert.match(config, /\[functions\.commerce-orders\]\s+verify_jwt = false/i)
})
