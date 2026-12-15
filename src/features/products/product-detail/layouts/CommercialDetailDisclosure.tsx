import type { ReactNode } from 'react'

/** Native disclosures keep reference content in the document and preserve keyboard access. */
export function CommercialDetailDisclosure({ title, children }: { title: string; children: ReactNode }) {
  if (!children) return null
  return <details className="commercial-disclosure">
    <summary>{title}<span aria-hidden="true" /></summary>
    <div className="commercial-disclosure__content">{children}</div>
  </details>
}
