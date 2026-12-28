const EVENT_KINDS = new Set(['earn', 'redeem', 'reversal'])

const cleanId = (value, label) => {
  if (typeof value !== 'string' || value.length < 1 || value.length > 160 || value.trim() !== value) {
    throw new TypeError(`${label} must be a non-empty bounded string`)
  }
  return value
}

function parseExistingEntries(entries, customerId) {
  if (!Array.isArray(entries)) throw new TypeError('Ledger entries must be an array')
  const ids = new Set()
  const idempotencyKeys = new Set()
  const reversals = new Set()
  let balancePoints = 0

  for (const entry of entries) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) throw new TypeError('Ledger entry is invalid')
    if (entry.customerId !== customerId) throw new TypeError('Ledger entries must belong to one customer')
    cleanId(entry.id, 'Entry id')
    cleanId(entry.idempotencyKey, 'Idempotency key')
    if (!EVENT_KINDS.has(entry.kind) || !Number.isSafeInteger(entry.deltaPoints) || entry.deltaPoints === 0) {
      throw new TypeError('Ledger entry kind or points are invalid')
    }
    if (!entry.createdAt || !Number.isFinite(Date.parse(entry.createdAt))) throw new TypeError('Ledger entry timestamp is invalid')
    if (ids.has(entry.id) || idempotencyKeys.has(entry.idempotencyKey)) throw new TypeError('Ledger entry identity is duplicated')
    if ((entry.kind === 'earn' && entry.deltaPoints <= 0) || (entry.kind === 'redeem' && entry.deltaPoints >= 0)) {
      throw new TypeError('Ledger entry sign does not match its kind')
    }
    if (entry.kind === 'reversal') {
      cleanId(entry.reversesEntryId, 'Reversed entry id')
      const target = entries.find((candidate) => candidate.id === entry.reversesEntryId)
      if (!target || target.kind === 'reversal' || entry.deltaPoints !== -target.deltaPoints || reversals.has(entry.reversesEntryId)) {
        throw new TypeError('Ledger reversal is invalid')
      }
      reversals.add(entry.reversesEntryId)
    }

    ids.add(entry.id)
    idempotencyKeys.add(entry.idempotencyKey)
    balancePoints += entry.deltaPoints
    if (!Number.isSafeInteger(balancePoints) || balancePoints < 0) throw new RangeError('Ledger balance cannot be negative or unsafe')
  }

  return { ids, idempotencyKeys, reversals, balancePoints }
}

function hasSameCommand(entry, command) {
  return entry.customerId === command.customerId
    && entry.kind === command.kind
    && (command.kind === 'reversal'
      ? entry.reversesEntryId === command.reversesEntryId
      : entry.deltaPoints === (command.kind === 'redeem' ? -command.points : command.points))
    && (entry.referenceId ?? null) === (command.referenceId ?? null)
}

/** Prepare one immutable ledger entry. Persist this result atomically with a unique idempotency constraint. */
export function prepareClubLedgerEntry(entries, command) {
  if (!command || typeof command !== 'object' || Array.isArray(command)) throw new TypeError('Ledger command is required')
  const customerId = cleanId(command.customerId, 'Customer id')
  const idempotencyKey = cleanId(command.idempotencyKey, 'Idempotency key')
  if (!EVENT_KINDS.has(command.kind)) throw new TypeError('Ledger event kind is unsupported')

  const state = parseExistingEntries(entries, customerId)
  const duplicate = entries.find((entry) => entry.idempotencyKey === idempotencyKey)
  if (duplicate) {
    if (!hasSameCommand(duplicate, command)) throw new TypeError('Idempotency key was reused with different content')
    return Object.freeze({ entry: duplicate, balancePoints: state.balancePoints, duplicate: true })
  }

  let deltaPoints
  let reversesEntryId
  if (command.kind === 'reversal') {
    reversesEntryId = cleanId(command.reversesEntryId, 'Reversed entry id')
    const target = entries.find((entry) => entry.id === reversesEntryId)
    if (!target || target.kind === 'reversal' || state.reversals.has(reversesEntryId)) {
      throw new TypeError('Ledger entry cannot be reversed')
    }
    deltaPoints = -target.deltaPoints
  } else {
    if (!Number.isSafeInteger(command.points) || command.points <= 0) throw new RangeError('Points must be a positive safe integer')
    deltaPoints = command.kind === 'redeem' ? -command.points : command.points
  }

  const nextBalance = state.balancePoints + deltaPoints
  if (!Number.isSafeInteger(nextBalance) || nextBalance < 0) throw new RangeError('Insufficient points or unsafe balance')
  const entry = Object.freeze({
    id: cleanId(command.entryId, 'Entry id'),
    customerId,
    idempotencyKey,
    kind: command.kind,
    deltaPoints,
    referenceId: command.referenceId === undefined ? undefined : cleanId(command.referenceId, 'Reference id'),
    ...(reversesEntryId ? { reversesEntryId } : {}),
    createdAt: cleanId(command.createdAt, 'Created at'),
  })
  if (!Number.isFinite(Date.parse(entry.createdAt))) throw new TypeError('Ledger command timestamp is invalid')
  if (state.ids.has(entry.id)) throw new TypeError('Ledger entry id is duplicated')

  return Object.freeze({ entry, balancePoints: nextBalance, duplicate: false })
}
