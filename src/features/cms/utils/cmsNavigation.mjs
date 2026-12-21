export function getCmsRequestedZoneId(hash, zones) {
  const query = String(hash ?? '').split('?')[1] ?? ''
  const requestedZone = new URLSearchParams(query).get('zone')
  return zones.some((zone) => zone.id === requestedZone) ? requestedZone : null
}
