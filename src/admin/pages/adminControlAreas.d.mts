type AdminControlArea = {
  title: string
  status: string
  detail: string
  href?: string
  action?: string
  kind: 'notice' | 'ready' | 'pending'
}

export const adminControlAreas: AdminControlArea[]
export function getAdminControlAreas(options?: { sharedWebQaConfigured?: boolean }): AdminControlArea[]
