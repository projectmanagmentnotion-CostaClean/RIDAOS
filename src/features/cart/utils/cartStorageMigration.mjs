import { migrateLegacyDtiCartState } from './migrateLegacyDtiCart.mjs'

export function migrateCartStorageState(persistedState, version) {
  const migrated = version < 2 ? migrateLegacyDtiCartState(persistedState) : persistedState
  if (!migrated || typeof migrated !== 'object') return migrated

  const cartState = { ...migrated }
  delete cartState.couponCode
  return cartState
}
