import assert from 'node:assert/strict'
import test from 'node:test'
import { isAllowedCommercePricingRuntimeUrl } from '../src/features/cart/utils/commerceCartPricingRuntimeConfig.mjs'

test('Commerce checkout runtime accepts only its exact Supabase QA project and local development', () => {
  assert.equal(isAllowedCommercePricingRuntimeUrl('https://uzldkpnenmfjfwqfkhre.supabase.co'), true)
  assert.equal(isAllowedCommercePricingRuntimeUrl('http://127.0.0.1:54321'), true)
  assert.equal(isAllowedCommercePricingRuntimeUrl('http://localhost:54321'), true)
  assert.equal(isAllowedCommercePricingRuntimeUrl('https://cvpagedrlculkqvvwxvu.supabase.co'), false)
  assert.equal(isAllowedCommercePricingRuntimeUrl('https://other-project.supabase.co'), false)
  assert.equal(isAllowedCommercePricingRuntimeUrl('https://uzldkpnenmfjfwqfkhre.supabase.co/other'), false)
  assert.equal(isAllowedCommercePricingRuntimeUrl('https://user:pass@uzldkpnenmfjfwqfkhre.supabase.co'), false)
  assert.equal(isAllowedCommercePricingRuntimeUrl('http://remote.example'), false)
})
