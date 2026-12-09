import test from 'node:test'
import assert from 'node:assert/strict'
import { getDtiAdaptationQuoteStatusLabel, getDtiArtworkValidationLabel, getDtiArtworkValidationNotes, getDtiCheckoutOrderStatusLabel, getDtiCheckoutTotalCents, getDtiConfirmedMilestones, getDtiStatusLabel } from '../src/features/dtf/dtiOrderPresentation.mjs'

const fixture = (overrides = {}) => ({
  id: '00000000-0000-4000-8000-000000000001',
  meters: 1,
  usefulWidthMm: 550,
  totalCents: 2000,
  currency: 'EUR',
  status: 'awaiting_artwork',
  paymentStatus: 'not_ready',
  productTotalCents: 1500,
  productVatCents: 260,
  shippingMethod: 'standard',
  shippingTotalCents: 500,
  shippingVatCents: 87,
  adaptationRequested: false,
  estimatedDispatchDate: null,
  preparationWorkingDays: null,
  confirmedLeadTime: null,
  leadTimeConfirmedAt: null,
  productionStartedAt: null,
  qualityControlCompletedAt: null,
  dispatchReadyAt: null,
  dispatchedAt: null,
  pickedUpAt: null,
  trackingReference: null,
  createdAt: '2026-01-01T10:00:00.000Z',
  ...overrides,
})

test('shows only the registered order and current actual state before payment', () => {
  const milestones = getDtiConfirmedMilestones(fixture())
  assert.deepEqual(milestones.map(({ id }) => id), ['received', 'artwork'])
  assert.equal(milestones.some(({ id }) => id === 'production' || id === 'dispatched'), false)
})

test('keeps confirmed payment separate from pending technical review', () => {
  const milestones = getDtiConfirmedMilestones(fixture({
    status: 'paid_awaiting_technical_review', paymentStatus: 'paid',
  }))
  assert.deepEqual(milestones.map(({ label }) => label), [
    'Pedido registrado', 'Pago confirmado', 'Pago confirmado · revisión técnica pendiente',
  ])
})

test('does not imply completed milestones from an active production or QC state', () => {
  const production = getDtiConfirmedMilestones(fixture({ status: 'in_production' }))
  assert.equal(production.find(({ id }) => id === 'production')?.current, true)
  assert.equal(production.some(({ id }) => id === 'quality-control'), false)

  const quality = getDtiConfirmedMilestones(fixture({ status: 'quality_control' }))
  assert.equal(quality.find(({ id }) => id === 'quality-control')?.current, true)
  assert.equal(quality.some(({ id }) => id === 'dispatched'), false)
})

test('uses dispatch and pickup only when backend state or timestamp confirms them', () => {
  const ready = getDtiConfirmedMilestones(fixture({ status: 'ready_for_dispatch', dispatchReadyAt: '2026-01-02T10:00:00Z' }))
  assert.equal(ready.at(-1).id, 'ready-for-dispatch')
  assert.equal(ready.some(({ id }) => id === 'dispatched'), false)

  const sent = getDtiConfirmedMilestones(fixture({ status: 'dispatched', dispatchedAt: '2026-01-03T10:00:00Z' }))
  assert.equal(sent.at(-1).id, 'dispatched')
  assert.equal(sent.at(-1).date, '2026-01-03T10:00:00Z')

  const pickup = getDtiConfirmedMilestones(fixture({ shippingMethod: 'pickup', status: 'picked_up', pickedUpAt: '2026-01-04T10:00:00Z' }))
  assert.equal(pickup.at(-1).id, 'picked-up')
})

test('orders confirmed backend timestamps chronologically and never adds future stages', () => {
  const milestones = getDtiConfirmedMilestones(fixture({
    status: 'quality_control', paymentStatus: 'paid',
    productionStartedAt: '2026-01-02T10:00:00Z',
    qualityControlCompletedAt: '2026-01-03T10:00:00Z',
  }))
  assert.deepEqual(milestones.map(({ id }) => id), ['received', 'paid', 'production', 'quality-control'])
  assert.equal(milestones.at(-1).current, true)
  assert.equal(milestones.some(({ id }) => id === 'ready-for-dispatch' || id === 'dispatched'), false)
})

test('falls back to a neutral status label for unknown backend values', () => {
  assert.equal(getDtiStatusLabel('unexpected_state'), 'Estado actualizado')
})

test('checkout reports server artwork validation even while the order is awaiting artwork', () => {
  assert.equal(getDtiCheckoutOrderStatusLabel('awaiting_artwork', 'passed'), 'Archivo recibido · validación técnica superada')
  assert.equal(getDtiCheckoutOrderStatusLabel('awaiting_artwork', 'pending_server_validation'), 'Archivo recibido · validación técnica en curso')
  assert.equal(getDtiCheckoutOrderStatusLabel('awaiting_artwork', 'manual_review'), 'Archivo recibido · revisión profesional pendiente')
  assert.equal(getDtiCheckoutOrderStatusLabel('awaiting_artwork', 'pending_upload'), 'Esperando el archivo')
  assert.equal(getDtiCheckoutOrderStatusLabel('awaiting_payment', 'passed'), 'Pendiente de pago')
})

test('maps artwork validation to customer language and reads only known safe metadata', () => {
  assert.equal(getDtiArtworkValidationLabel('manual_review'), 'Revisión profesional necesaria')
  assert.deepEqual(getDtiArtworkValidationNotes({
    reason: 'Transparencia detectada', dimensions: { width: 1200, height: 800 }, reviewRequired: true,
    secretLikeField: 'must not be rendered',
  }), ['Transparencia detectada', 'Dimensiones: 1200 × 800 px', 'Requiere revisión profesional'])
  assert.deepEqual(getDtiArtworkValidationNotes(null), [])
})

test('maps adaptation quote states without treating a pending quote as approved', () => {
  assert.equal(getDtiAdaptationQuoteStatusLabel('awaiting_customer_approval'), 'Pendiente de aprobación del cliente')
  assert.equal(getDtiAdaptationQuoteStatusLabel('approved'), 'Aprobado')
})

test('validates the canonical server order total without adding an approved quote twice', () => {
  assert.equal(getDtiCheckoutTotalCents(2000, 1500, 500, { status: 'awaiting_customer_approval', total_cents: 4235 }), 2000)
  assert.equal(getDtiCheckoutTotalCents(6235, 1500, 500, { status: 'approved', total_cents: 4235 }), 6235)
  assert.equal(getDtiCheckoutTotalCents(2000, 1500, 500, { status: 'approved', total_cents: 4235 }), null)
  assert.equal(getDtiCheckoutTotalCents(2000, 1500, 500, null), 2000)
  assert.equal(getDtiCheckoutTotalCents(Number.NaN, 1500, 500, null), null)
  assert.equal(getDtiCheckoutTotalCents(Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER, 1, null), null)
  assert.equal(getDtiCheckoutTotalCents(2000, 1400, 500, null), null)
})
