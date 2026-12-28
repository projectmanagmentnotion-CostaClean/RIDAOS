import assert from 'node:assert/strict'
import test from 'node:test'
import { prepareClubLedgerEntry } from '../supabase/functions/_shared/clubLedgerRules.mjs'

const command = (overrides = {}) => ({
  entryId: 'entry-1',
  customerId: 'customer-synthetic-1',
  idempotencyKey: 'event-1',
  kind: 'earn',
  points: 100,
  referenceId: 'order-synthetic-1',
  createdAt: '2026-12-26T12:00:00.000Z',
  ...overrides,
})

test('Club ledger prepares auditable point deltas without a points-to-currency rule', () => {
  const prepared = prepareClubLedgerEntry([], command())
  assert.equal(prepared.entry.deltaPoints, 100)
  assert.equal(prepared.balancePoints, 100)
  assert.equal(prepared.duplicate, false)
  assert.equal(Object.hasOwn(prepared.entry, 'currencyValue'), false)
})

test('Club ledger rejects overspending and non-integer or unsafe point amounts', () => {
  assert.throws(() => prepareClubLedgerEntry([], command({ kind: 'redeem', points: 1 })), /Insufficient points/)
  assert.throws(() => prepareClubLedgerEntry([], command({ points: 1.5 })), /positive safe integer/)
  assert.throws(() => prepareClubLedgerEntry([], command({ points: Number.MAX_SAFE_INTEGER + 1 })), /positive safe integer/)
})

test('Club ledger makes exact idempotent retries observable and rejects key reuse with changed content', () => {
  const earned = prepareClubLedgerEntry([], command()).entry
  const replay = prepareClubLedgerEntry([earned], command({ entryId: 'entry-retry' }))
  assert.equal(replay.duplicate, true)
  assert.equal(replay.entry.id, earned.id)
  assert.equal(replay.balancePoints, 100)
  assert.throws(() => prepareClubLedgerEntry([earned], command({ points: 120 })), /reused with different content/)
})

test('Club ledger allows one compensating reversal and prevents repeating it', () => {
  const earned = prepareClubLedgerEntry([], command()).entry
  const redemption = prepareClubLedgerEntry([earned], command({
    entryId: 'entry-2', idempotencyKey: 'event-2', kind: 'redeem', points: 40,
  })).entry
  const reversal = prepareClubLedgerEntry([earned, redemption], command({
    entryId: 'entry-3', idempotencyKey: 'event-3', kind: 'reversal', points: undefined, reversesEntryId: redemption.id,
  }))

  assert.equal(reversal.entry.deltaPoints, 40)
  assert.equal(reversal.balancePoints, 100)
  assert.throws(() => prepareClubLedgerEntry([earned, redemption], command({
    entryId: 'entry-credit-reversal', idempotencyKey: 'event-credit-reversal', kind: 'reversal', points: undefined, reversesEntryId: earned.id,
  })), /Insufficient points/)
  assert.throws(() => prepareClubLedgerEntry([earned, redemption, reversal.entry], command({
    entryId: 'entry-4', idempotencyKey: 'event-4', kind: 'reversal', points: undefined, reversesEntryId: redemption.id,
  })), /cannot be reversed/)
})

test('Club ledger rejects cross-customer histories and malformed reversals', () => {
  const earned = prepareClubLedgerEntry([], command()).entry
  assert.throws(() => prepareClubLedgerEntry([earned], command({ customerId: 'customer-synthetic-2' })), /one customer/)
  assert.throws(() => prepareClubLedgerEntry([earned], command({
    entryId: 'entry-reversal', idempotencyKey: 'event-reversal', kind: 'reversal', points: undefined, reversesEntryId: 'missing',
  })), /cannot be reversed/)
})
