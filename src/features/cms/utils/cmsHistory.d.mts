export const CMS_HISTORY_LIMIT: number
export function appendCmsHistory<T>(history: Record<string, T[]>, sourcePath: string, revision: T, limit?: number): Record<string, T[]>
