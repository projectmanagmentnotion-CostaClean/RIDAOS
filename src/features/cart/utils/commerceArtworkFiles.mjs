const filesByCartItem = new Map()

export function rememberCommerceArtwork(itemId, file) {
  if (typeof itemId !== 'string' || !itemId || !file || typeof file !== 'object') {
    throw new TypeError('Artwork file reference is invalid')
  }
  filesByCartItem.set(itemId, file)
}

export function getCommerceArtwork(itemId) {
  return filesByCartItem.get(itemId) ?? null
}

export function forgetCommerceArtwork(itemId) {
  filesByCartItem.delete(itemId)
}

export function clearCommerceArtworkFiles() {
  filesByCartItem.clear()
}
