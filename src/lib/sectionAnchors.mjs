export function isSectionAnchor(href) {
  return typeof href === 'string' && href.startsWith('#') && !href.startsWith('#/')
}

export function handleSectionAnchor(event, href, documentRef, reducedMotion = false) {
  if (!isSectionAnchor(href)) return false

  event.preventDefault()
  const target = documentRef?.getElementById(href.slice(1))
  target?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' })
  return true
}
