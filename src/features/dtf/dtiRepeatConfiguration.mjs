const DTI_REPEAT_CONFIGURATION_KEY = 'ridaos:dti-repeat-configuration:v1'

function getSessionStorage() {
  try {
    return typeof window === 'undefined' ? null : window.sessionStorage
  } catch {
    return null
  }
}

export function saveDtiRepeatConfiguration(configuration, storage = getSessionStorage()) {
  const meters = Number(configuration?.meters)
  const shippingMethod = configuration?.shippingMethod
  if (!storage || !Number.isFinite(meters) || meters < 1 || !['pickup', 'standard'].includes(shippingMethod)) return false

  try {
    storage.setItem(DTI_REPEAT_CONFIGURATION_KEY, JSON.stringify({ meters, shippingMethod }))
    return true
  } catch {
    return false
  }
}

export function consumeDtiRepeatConfiguration(storage = getSessionStorage()) {
  if (!storage) return null
  let raw
  try {
    raw = storage.getItem(DTI_REPEAT_CONFIGURATION_KEY)
    storage.removeItem(DTI_REPEAT_CONFIGURATION_KEY)
  } catch {
    return null
  }
  if (!raw) return null

  try {
    const configuration = JSON.parse(raw)
    const meters = Number(configuration?.meters)
    const shippingMethod = configuration?.shippingMethod
    if (!Number.isFinite(meters) || meters < 1 || !['pickup', 'standard'].includes(shippingMethod)) return null
    return { meters, shippingMethod }
  } catch {
    return null
  }
}
