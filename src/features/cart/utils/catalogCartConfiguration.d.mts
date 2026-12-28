export function captureCatalogConfiguration(config?: Record<string, unknown>): Record<string, string>
export function restoreCatalogConfiguration(options?: Record<string, unknown>, fields?: Array<{
  key: string
  type: string
  options?: Array<{ value: string }>
}>): Record<string, string>
