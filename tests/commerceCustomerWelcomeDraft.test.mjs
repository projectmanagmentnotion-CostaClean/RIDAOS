import assert from 'node:assert/strict'
import test from 'node:test'
import { renderCustomerWelcomeDraft } from '../src/features/email-experience/customerWelcomeDraft.mjs'

test('customer welcome remains transactional, non-sendable, and independent from marketing consent', () => {
  const draft = renderCustomerWelcomeDraft({ displayName: 'Cliente de prueba' })

  assert.equal(draft.category, 'transactional')
  assert.equal(draft.requiresMarketingConsent, false)
  assert.equal(draft.sendable, false)
  assert.equal(draft.templateKey, 'customer_welcome')
  assert.match(draft.text, /Hola, Cliente de prueba/)
  assert.match(draft.html, /Borrador local de bienvenida/)
})

test('welcome draft escapes names and removes control characters', () => {
  const draft = renderCustomerWelcomeDraft({ displayName: '<Cliente>\n"Demo"' })

  assert.match(draft.html, /Hola, &lt;Cliente&gt; &quot;Demo&quot;/)
  assert.doesNotMatch(draft.html, /<Cliente>/)
  assert.doesNotMatch(draft.text, /\n"Demo"/)
})

test('welcome draft supports light, dark, and narrow-screen email clients', () => {
  const draft = renderCustomerWelcomeDraft()

  assert.match(draft.html, /name="color-scheme" content="light dark"/)
  assert.match(draft.html, /prefers-color-scheme:dark/)
  assert.match(draft.html, /max-width:480px/)
})
