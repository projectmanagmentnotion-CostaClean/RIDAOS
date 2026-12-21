export type RouteSeoMetaDraft = Readonly<Record<string, { title?: string; description?: string }>>
export const MAX_ROUTE_SEO_TITLE_LENGTH: 70
export const MAX_ROUTE_SEO_DESCRIPTION_LENGTH: 180
export function resolveRouteSeoMeta(
  routeHash: string,
  draft: RouteSeoMetaDraft,
  fallback: { title: string; description: string },
): { title: string; description: string }
