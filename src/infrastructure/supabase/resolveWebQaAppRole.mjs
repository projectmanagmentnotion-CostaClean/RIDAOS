const rolePriority = ['super_admin', 'admin', 'designer', 'production', 'customer']

/** Resolve only the server-signed app_metadata claim returned by Supabase Auth. */
export function resolveWebQaAppRole(appMetadata) {
  if (!appMetadata || typeof appMetadata !== 'object' || Array.isArray(appMetadata)) return 'guest'

  const raw = appMetadata.ridaos_web_roles
  const roles = Array.isArray(raw) ? raw.filter((role) => typeof role === 'string') : []
  const roleMap = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
  const has = (role) => roles.includes(role) || roleMap[role] === true

  return rolePriority.find(has) ?? 'guest'
}
