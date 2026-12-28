/** Only the local demo repository is safe to query before server-side ownership exists. */
export function canQueryArtworkHistory(dataMode) {
  return dataMode === 'mock'
}
