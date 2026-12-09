import assert from 'node:assert/strict'
import test from 'node:test'
import { createSupabaseQuoteRateLimitConsumer } from '../api/quote-rate-limit.mjs'

const QA_URL = 'https://uzldkpnenmfjfwqfkhre.supabase.co'
const secret = 'qa-secret-never-print'
const key = 'a'.repeat(64)
const input = { key, windowMs: 15 * 60 * 1000, limit: 4 }

test('shared quote limiter calls only the verified QA RPC with the HMAC key', async () => {
  const calls = []
  const consume = createSupabaseQuoteRateLimitConsumer({
    env: { VERCEL_ENV: 'preview', QUOTE_RATE_LIMIT_SUPABASE_URL: QA_URL, QUOTE_RATE_LIMIT_SUPABASE_SECRET_KEY: secret },
    fetchImpl: async (url, init) => {
      calls.push({ url, init })
      return { ok: true, async json() { return true } }
    },
  })

  assert.equal(await consume(input), true)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].url, `${QA_URL}/rest/v1/rpc/consume_quote_submission_rate_limit`)
  assert.equal(calls[0].init.method, 'POST')
  assert.equal(calls[0].init.headers.apikey, secret)
  assert.deepEqual(JSON.parse(calls[0].init.body), { p_key: key, p_window_seconds: 900, p_limit: 4 })
})

test('shared quote limiter fails closed for Production and other Supabase projects', async () => {
  let fetchCalls = 0
  const fetchImpl = async () => { fetchCalls += 1; return { ok: true, async json() { return true } } }
  const production = createSupabaseQuoteRateLimitConsumer({
    env: { VERCEL_ENV: 'production', QUOTE_RATE_LIMIT_SUPABASE_URL: QA_URL, QUOTE_RATE_LIMIT_SUPABASE_SECRET_KEY: secret },
    fetchImpl,
  })
  const otherProject = createSupabaseQuoteRateLimitConsumer({
    env: { VERCEL_ENV: 'preview', QUOTE_RATE_LIMIT_SUPABASE_URL: 'https://production-project.supabase.co', QUOTE_RATE_LIMIT_SUPABASE_SECRET_KEY: secret },
    fetchImpl,
  })
  assert.equal(production, null)
  assert.equal(otherProject, null)
  assert.equal(fetchCalls, 0)
})

test('shared quote limiter fails closed for invalid input, missing secrets and network failures', async () => {
  let fetchCalls = 0
  const env = { VERCEL_ENV: 'preview', QUOTE_RATE_LIMIT_SUPABASE_URL: QA_URL, QUOTE_RATE_LIMIT_SUPABASE_SECRET_KEY: secret }
  const failingFetch = async () => { fetchCalls += 1; throw new Error('network failure') }
  const consume = createSupabaseQuoteRateLimitConsumer({ env, fetchImpl: failingFetch })
  assert.equal(await consume({ ...input, key: 'raw-ip-address' }), false)
  assert.equal(fetchCalls, 0)
  assert.equal(await consume(input), false)
  assert.equal(fetchCalls, 1)
  assert.equal(createSupabaseQuoteRateLimitConsumer({ env: { VERCEL_ENV: 'preview' } }), null)
})
