const protectedCommercePreviewHosts = new Set([
  'ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app',
])

export function canAccessCommercePreviewTools(hostname, { development = false } = {}) {
  if (development) return true

  const normalizedHost = String(hostname ?? '').trim().toLowerCase().replace(/\.$/, '')
  return protectedCommercePreviewHosts.has(normalizedHost)
}
