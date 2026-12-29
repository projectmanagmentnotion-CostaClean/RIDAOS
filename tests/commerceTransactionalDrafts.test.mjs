import assert from 'node:assert/strict'
import test from 'node:test'
import {
  commerceTransactionalTemplateKeys,
  renderCommerceTransactionalDraft,
} from '../src/features/email-experience/commerceTransactionalDrafts.mjs'

const requiredTemplateKeys = [
  'order_received',
  'artwork_received',
  'artwork_review',
  'artwork_approved',
  'quote_ready',
  'payment_confirmed',
  'production_started',
  'order_dispatched',
  'ready_for_pickup',
  'order_picked_up',
  'thank_you',
]

test('all required transactional drafts are available and remain non-sendable without marketing consent', () => {
  assert.deepEqual(commerceTransactionalTemplateKeys, requiredTemplateKeys)

  for (const templateKey of requiredTemplateKeys) {
    const draft = renderCommerceTransactionalDraft({ templateKey })
    assert.equal(draft.category, 'transactional', templateKey)
    assert.equal(draft.requiresMarketingConsent, false, templateKey)
    assert.equal(draft.requiresServerEvent, true, templateKey)
    assert.equal(draft.sendable, false, templateKey)
    assert.ok(draft.subject.length > 0, templateKey)
    assert.ok(draft.text.includes('no se ha enviado ninguna comunicación'), templateKey)
  }
})

test('transactional previews declare light/dark and narrow-screen presentation', () => {
  const draft = renderCommerceTransactionalDraft({ templateKey: 'order_received' })

  assert.match(draft.html, /name="color-scheme" content="light dark"/)
  assert.match(draft.html, /prefers-color-scheme:dark/)
  assert.match(draft.html, /max-width:480px/)
  assert.match(draft.html, /max-width:600px/)
  assert.match(draft.html, /lang="es"/)
  assert.match(draft.html, /Vista previa local de plantilla transaccional/)
})

test('transactional drafts escape HTML fields and bound control characters and lengths', () => {
  const draft = renderCommerceTransactionalDraft({
    templateKey: 'order_received',
    displayName: '<img src=x onerror="alert(1)">\nCliente',
    orderReference: `ORD-${'x'.repeat(100)}`,
    stateLabel: 'Pendiente\n<script>alert(2)</script>',
  })

  assert.ok(draft.html.includes('&lt;img src=x onerror=&quot;alert(1)&quot;&gt; Cliente'))
  assert.ok(draft.html.includes('&lt;script&gt;alert(2)&lt;/script&gt;'))
  assert.ok(!draft.html.includes('<img src=x'))
  assert.ok(!draft.html.includes('<script>'))
  assert.ok(draft.text.includes('Pendiente <script>alert(2)</script>'))
  assert.ok(!draft.text.includes('\n<script>'))
  assert.ok(draft.text.includes(`Referencia: ORD-${'x'.repeat(76)}`))
  assert.ok(!draft.text.includes(`Referencia: ORD-${'x'.repeat(77)}`))
})

test('unknown transactional keys fail closed', () => {
  assert.throws(
    () => renderCommerceTransactionalDraft({ templateKey: 'send_now' }),
    /Unsupported transactional draft/,
  )
})

