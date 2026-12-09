type SectionAnchorEvent = Pick<MouseEvent, 'preventDefault'>
type SectionAnchorDocument = Pick<Document, 'getElementById'>

export function isSectionAnchor(href: unknown): href is `#${string}`
export function handleSectionAnchor(
  event: SectionAnchorEvent,
  href: string,
  documentRef: SectionAnchorDocument,
  reducedMotion?: boolean,
): boolean
