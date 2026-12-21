import type { CmsSnapshot } from '../types/cms'

export const CMS_SNAPSHOT_MAX_BYTES: number
export const CMS_SNAPSHOT_MAX_RECORDS: number
export function isCmsSnapshot(value: unknown): value is CmsSnapshot
