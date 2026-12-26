import test from 'node:test'
import assert from 'node:assert/strict'
import {
  listTransactionalEmailTemplates,
  renderTransactionalEmailTemplate,
} from '../src/admin/email/transactionalEmailTemplates.mjs'

const sample = { customerName: 'Cliente QA', orderReference: 'RP-QA-0001', productName: 'DTI Innuro' }

test('lists quote, DTI order and verified payment templates without send capability', () => {
  const templates = listTransactionalEmailTemplates()
  assert.deepEqual(templates.map(({ id }) => id), ['quote-received', 'dti-order-received', 'payment-confirmed'])
  assert.ok(templates.every((template) => !('send' in template)))
})

test('quote receipt does not imply an order, price, deadline or payment', () => {
  const rendered = renderTransactionalEmailTemplate('quote-received', sample)
  assert.match(rendered.subject, /solicitud de presupuesto/i)
  assert.match(rendered.paragraphs.join(' '), /no confirma un pedido, un precio, un plazo de producción ni un pago/i)
})

test('DTI order receipt keeps technical review and production authorization separate', () => {
  const rendered = renderTransactionalEmailTemplate('dti-order-received', sample)
  assert.match(rendered.paragraphs.join(' '), /RP-QA-0001/)
  assert.match(rendered.paragraphs.join(' '), /revisión técnica del archivo sigue pendiente/i)
  assert.match(rendered.paragraphs.join(' '), /no autoriza la producción ni confirma un pago/i)
})

test('payment confirmation stays separate from file approval and production', () => {
  const rendered = renderTransactionalEmailTemplate('payment-confirmed', sample)
  assert.match(rendered.paragraphs.join(' '), /El pago del pedido RP-QA-0001 .* se ha confirmado/)
  assert.match(rendered.paragraphs.join(' '), /revisión técnica del archivo y la autorización de producción se gestionan por separado/i)
})

test('HTML preview escapes data before interpolation reaches markup', () => {
  const rendered = renderTransactionalEmailTemplate('quote-received', { ...sample, customerName: '<img src=x onerror=alert(1)>' })
  assert.match(rendered.html, /&lt;img src=x onerror=alert\(1\)&gt;/)
  assert.doesNotMatch(rendered.html, /<img/)
})
