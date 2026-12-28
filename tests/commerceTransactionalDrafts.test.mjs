import assert from 'node:assert/strict'
import test from 'node:test'
import { commerceTransactionalTemplateKeys, renderCommerceTransactionalDraft } from '../src/features/email-experience/commerceTransactionalDrafts.mjs'

test('Commerce transaction previews cover lifecycle copy without becoming sendable', () => {
  assert.deepEqual(commerceTransactionalTemplateKeys, [
    'order_received', 'artwork_received', 'artwork_review', 'artwork_approved', 'quote_ready', 'payment_confirmed',
    'production_started', 'order_dispatched', 'ready_for_pickup', 'order_picked_up', 'thank_you',
  ])
  for (const templateKey of commerceTransactionalTemplateKeys) {
    const draft = renderCommerceTransactionalDraft({ templateKey })
    assert.equal(draft.category, 'transactional')
    assert.equal(draft.requiresMarketingConsent, false)
    assert.equal(draft.sendable, false)
    assert.equal(draft.requiresServerEvent, true)
    assert.match(draft.text, /Vista previa local: no se ha enviado ninguna comunicación/)
    assert.match(draft.html, /Vista previa local de plantilla transaccional\. No se ha enviado ninguna comunicación/)
  }
})

test('transaction preview renderer escapes personalized text and strips control characters', () => {
  const draft = renderCommerceTransactionalDraft({
    templateKey: 'order_received',
    displayName: '<Cliente>\nDemo',
    orderReference: 'RIDAOS <QA>\t01',
    stateLabel: 'Pendiente & revisión',
  })
  assert.match(draft.text, /Hola, <Cliente> Demo/)
  assert.match(draft.text, /RIDAOS <QA> 01/)
  assert.match(draft.html, /Hola, &lt;Cliente&gt; Demo/)
  assert.match(draft.html, /RIDAOS &lt;QA&gt; 01/)
  assert.match(draft.html, /Pendiente &amp; revisión/)
  assert.doesNotMatch(draft.html, /<Cliente>/)
})

test('transaction preview uses light, dark and narrow-screen email styles', () => {
  const draft = renderCommerceTransactionalDraft({ templateKey: 'artwork_received' })
  assert.match(draft.html, /name="color-scheme" content="light dark"/)
  assert.match(draft.html, /prefers-color-scheme:dark/)
  assert.match(draft.html, /max-width:480px/)
})

test('unknown transaction keys fail closed', () => {
  assert.throws(() => renderCommerceTransactionalDraft({ templateKey: 'marketing_campaign' }), /Unsupported transactional draft/)
})
