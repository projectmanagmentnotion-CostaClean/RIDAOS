export function parseCmsPreviewOverrideMap(raw, knownSourcePaths) {
  if (typeof raw !== 'string' || !(knownSourcePaths instanceof Set)) return {}

  try {
    const parsed = JSON.parse(raw)
    if (
      !parsed ||
      (parsed.version !== 1 && parsed.version !== 2) ||
      !parsed.overrides ||
      typeof parsed.overrides !== 'object' ||
      Array.isArray(parsed.overrides)
    ) {
      return {}
    }

    return Object.fromEntries(
      Object.values(parsed.overrides)
        .filter((record) => record && typeof record.sourcePath === 'string' && knownSourcePaths.has(record.sourcePath))
        .map((record) => [record.sourcePath, record.payload]),
    )
  } catch {
    return {}
  }
}
