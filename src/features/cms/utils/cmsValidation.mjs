export const CMS_SNAPSHOT_MAX_BYTES = 5 * 1024 * 1024
export const CMS_SNAPSHOT_MAX_RECORDS = 200

export function isCmsSnapshot(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false

  const snapshot = value
  if (
    snapshot.version !== 1 ||
    typeof snapshot.exportedAt !== 'string' ||
    !Number.isFinite(Date.parse(snapshot.exportedAt)) ||
    !Array.isArray(snapshot.records) ||
    snapshot.records.length > CMS_SNAPSHOT_MAX_RECORDS
  ) return false

  const sourcePaths = new Set()
  return snapshot.records.every((record) => {
    if (
      !record ||
      typeof record !== 'object' ||
      typeof record.sourcePath !== 'string' ||
      !record.sourcePath.trim() ||
      typeof record.updatedAt !== 'string' ||
      !Number.isFinite(Date.parse(record.updatedAt)) ||
      !Object.hasOwn(record, 'payload') ||
      sourcePaths.has(record.sourcePath)
    ) return false

    sourcePaths.add(record.sourcePath)
    return true
  })
}
