export type AdminNavigationStatus = 'demo' | 'local' | 'planned'

export type AdminNavigationItem = {
  label: string
  href?: string
  status: AdminNavigationStatus
}

export type AdminNavigationGroup = {
  id: string
  label: string
  openByDefault: boolean
  items: AdminNavigationItem[]
}

export const ADMIN_NAVIGATION: AdminNavigationGroup[]
export const ADMIN_HOME: AdminNavigationItem & { href: string }
export function isAdminNavigationItemActive(href: string, currentHash: string): boolean
