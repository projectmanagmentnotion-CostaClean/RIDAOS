export type RouteSeoMetaDraft = Readonly<Record<string, { title?: string; description?: string }>>
export function resolveRouteSeoMeta(
  routeHash: string,
  draft: RouteSeoMetaDraft,
  fallback: { title: string; description: string },
): { title: string; description: string }
