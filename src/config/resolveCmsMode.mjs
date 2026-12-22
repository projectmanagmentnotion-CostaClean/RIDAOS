const WEB_QA_PREVIEW_HOST = 'ridaos-git-f-5942cd-projectmanagmentnotion-costacleans-projects.vercel.app'

export function resolveCmsMode(value, hostname) {
  if (value !== 'shared') return 'local'
  if (hostname === WEB_QA_PREVIEW_HOST || hostname === 'localhost' || hostname === '127.0.0.1') return 'shared'
  return 'local'
}
