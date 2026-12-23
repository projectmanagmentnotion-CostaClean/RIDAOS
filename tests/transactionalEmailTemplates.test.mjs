import test from 'node:test'
import assert from 'node:assert/strict'
import { renderOrderCreated, renderPaymentConfirmed, renderQuoteReceived } from '../src/features/transactional-email/templates.mjs'

test('quote receipt confirms only receipt and escapes values for HTML', () => {
  const message = renderQuoteReceived({ requestReference: '<R-1>' })

  assert.match(message.subject, /solicitud de presupuesto/i)
  assert.match(message.text, /No confirma precio, plazo, disponibilidad ni inicio de producción/)
  assert.match(message.html, /&lt;R-1&gt;/)
  assert.doesNotMatch(message.html, /<R-1>/)
})

test('order-created email accepts the backend-provided next step without inventing timing', () => {
  const message = renderOrderCreated({ orderReference: 'QA-1', nextStep: 'Pendiente de revisión del archivo.' })

  assert.match(message.text, /QA-1/)
  assert.match(message.text, /Pendiente de revisión del archivo/)
  assert.doesNotMatch(message.text, /se enviará|llegará en/i)
})

test('payment confirmation keeps payment distinct from technical approval and production', () => {
  const message = renderPaymentConfirmed({ orderReference: 'QA-2', confirmedTotal: '30,00 €' })

  assert.match(message.text, /30,00 €/)
  assert.match(message.text, /no representa por sí sola la aprobación técnica/)
})
