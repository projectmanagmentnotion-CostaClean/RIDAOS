export function dtiArtworkFileWasAccepted(file, acceptedFile) {
  return Boolean(file && file === acceptedFile)
}

export function dtiArtworkCanEnterCart(file, acceptance) {
  return Boolean(file && acceptance && (acceptance.clientAccepted || acceptance.designerHelpRequested))
}

const dtiArtworkFileExtensions = new Set(['png', 'pdf', 'ai', 'psd', 'svg', 'cdr'])

export function dtiArtworkRecoveryFileAllowed(file) {
  if (!file || typeof file.name !== 'string' || typeof file.size !== 'number' || !Number.isFinite(file.size) || file.size <= 0) return false
  const parts = file.name.trim().toLowerCase().split('.')
  if (parts.length < 2 || !parts[0]) return false
  const extension = parts.pop()
  return Boolean(extension && dtiArtworkFileExtensions.has(extension))
}

const artworkEditableOrderStatuses = new Set([
  'awaiting_artwork',
  'awaiting_artwork_review',
  'awaiting_manual_timeline',
])

export function dtiOrderCanRetryArtwork(status) {
  if (status == null || status === '') return true
  return artworkEditableOrderStatuses.has(String(status))
}
