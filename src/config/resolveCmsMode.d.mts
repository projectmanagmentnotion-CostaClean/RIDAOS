import type { CmsMode } from './runtime'

export function resolveCmsMode(value: string | undefined, hostname: string | undefined): CmsMode
export function isSharedCmsHostAllowed(hostname: string | undefined): boolean
