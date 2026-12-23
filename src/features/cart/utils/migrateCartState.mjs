import { migrateLegacyDtiCartState } from './migrateLegacyDtiCart.mjs'

export function migrateCartState(state, version) {
  if (!state || typeof state !== 'object') return state

  const migrated = version < 2 ? migrateLegacyDtiCartState(state) : state
  if (version < 3) {
    return {
      ...migrated,
      quoteDrafts: Array.isArray(migrated.quoteDrafts) ? migrated.quoteDrafts : [],
    }
  }

  return migrated
}
