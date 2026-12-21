export function resolveRouteSeoMeta(routeHash, draft, fallback) {
  const [path] = routeHash.split('?')
  const candidate = draft?.[path]

  return {
    title: typeof candidate?.title === 'string' && candidate.title.trim() ? candidate.title.trim() : fallback.title,
    description: typeof candidate?.description === 'string' && candidate.description.trim()
      ? candidate.description.trim()
      : fallback.description,
  }
}
