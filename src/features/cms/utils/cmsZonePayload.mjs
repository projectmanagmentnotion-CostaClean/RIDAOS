export function getCmsZonePayload(payload, key) {
  if (!key || !payload || typeof payload !== 'object' || !(key in payload)) return payload
  return payload[key]
}

export function mergeCmsZonePayload(payload, key, value) {
  if (!key || !payload || typeof payload !== 'object' || Array.isArray(payload)) return value
  return { ...payload, [key]: value }
}
