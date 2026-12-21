import CtaPanel from '../../components/CtaPanel'
import { homeFoundationContent } from '../../content/homeContent'
import { useCmsPreviewDocument } from '../../features/cms-preview'
import { resolveHomeFoundationPreview } from './resolveHomeFoundationPreview.mjs'
import SectionHeader from '../../components/SectionHeader'
import { getPublicCtaHref } from '../../lib/navigation'

/**
 * Editable Zone: HOME_FOUNDATION
 * Content: src/content/homeContent.ts
 * Visual component: src/sections/home/FoundationSection.tsx
 */
function FoundationSection() {
  const previewFoundation = useCmsPreviewDocument(
    'src/content/homeContent.ts',
    homeFoundationContent,
    (document: { homeFoundationContent?: typeof homeFoundationContent }) => document.homeFoundationContent,
  )
  const foundationContent = resolveHomeFoundationPreview(homeFoundationContent, previewFoundation)

  return (
    <div className="split-grid home-lower-grid" data-animate="reveal" data-scene="TEXTILE_DTF_TRANSITION" data-zone="HOME_FOUNDATION">
      <CtaPanel
        actions={
          <>
            <a className="action-button action-link-button" data-cursor="interest" href={getPublicCtaHref('catalogo')}>
              {foundationContent.panelPrimaryCtaLabel}
            </a>
            <a className="card-link" data-cursor="interest" href={getPublicCtaHref('guia')}>
              {foundationContent.panelSecondaryCtaLabel}
            </a>
          </>
        }
        className="home-foundation-panel cursor-interest"
        description={foundationContent.panelDescription}
        label={foundationContent.panelLabel}
        title={foundationContent.panelTitle}
      />

      <article className="content-card home-quick-panel hover-lift cursor-interest" data-animate="panel" data-cursor="interest" tabIndex={0}>
        <SectionHeader title={foundationContent.quickPanelTitle} />
        <ul className="detail-list">
          {foundationContent.quickLinks.map((link) => (
            <li key={link.label}>
              <a className="card-link" data-cursor="interest" href={getPublicCtaHref(link.routeKey)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </article>
    </div>
  )
}

export default FoundationSection
