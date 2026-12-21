export const MAX_ROUTE_SEO_TITLE_LENGTH = 70
export const MAX_ROUTE_SEO_DESCRIPTION_LENGTH = 180

function resolveField(value, fallback, maxLength) {
  if (typeof value !== 'string') return fallback
  const normalized = value.trim()
  return normalized && normalized.length <= maxLength ? normalized : fallback
}

export function resolveRouteSeoMeta(routeHash, draft, fallback) {
  const [path] = routeHash.split('?')
  const candidate = draft?.[path]

  return {
    title: resolveField(candidate?.title, fallback.title, MAX_ROUTE_SEO_TITLE_LENGTH),
    description: resolveField(candidate?.description, fallback.description, MAX_ROUTE_SEO_DESCRIPTION_LENGTH),
  }
}
