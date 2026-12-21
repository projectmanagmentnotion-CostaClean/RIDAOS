const MAX_COPY_LENGTH = 600

const safeText = (value, fallback) =>
  typeof value === 'string' && value.length <= MAX_COPY_LENGTH ? value : fallback

/** Merge editorial labels but retain each approved quick-link route key. */
export function resolveHomeFoundationPreview(fallback, draft) {
  if (!draft || typeof draft !== 'object' || Array.isArray(draft)) return fallback

  const draftLinks = Array.isArray(draft.quickLinks) ? draft.quickLinks : []
  const linksByRoute = new Map(
    draftLinks
      .filter((link) => link && typeof link.routeKey === 'string')
      .map((link) => [link.routeKey, link]),
  )

  return {
    ...fallback,
    panelLabel: safeText(draft.panelLabel, fallback.panelLabel),
    panelTitle: safeText(draft.panelTitle, fallback.panelTitle),
    panelDescription: safeText(draft.panelDescription, fallback.panelDescription),
    panelPrimaryCtaLabel: safeText(draft.panelPrimaryCtaLabel, fallback.panelPrimaryCtaLabel),
    panelSecondaryCtaLabel: safeText(draft.panelSecondaryCtaLabel, fallback.panelSecondaryCtaLabel),
    quickPanelTitle: safeText(draft.quickPanelTitle, fallback.quickPanelTitle),
    quickLinks: fallback.quickLinks.map((link) => {
      const copy = linksByRoute.get(link.routeKey)
      return copy ? { ...link, label: safeText(copy.label, link.label) } : link
    }),
  }
}
