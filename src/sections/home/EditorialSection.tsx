import SeoContentBlock from '../../components/SeoContentBlock'
import { dtfEntry } from '../../catalog/products/dtf'
import { homeEditorialContent } from '../../content/homeContent'
import { useCmsPreviewDocument } from '../../features/cms-preview'
import { resolveHomeEditorialPreview } from './resolveHomeEditorialPreview.mjs'

/**
 * Editable Zone: HOME_EDITORIAL
 * Content: src/content/homeContent.ts
 * Visual component: src/sections/home/EditorialSection.tsx
 */
function EditorialSection() {
  const previewEditorial = useCmsPreviewDocument(
    'src/content/homeContent.ts',
    homeEditorialContent,
    (document: { homeEditorialContent?: typeof homeEditorialContent }) => document.homeEditorialContent,
  )
  const editorialContent = resolveHomeEditorialPreview(homeEditorialContent, previewEditorial)

  return (
    <section className="content-section content-grid-two" data-animate="reveal" data-scene="PRODUCTION_DETAIL_TRANSITION" data-zone="HOME_EDITORIAL">
      <SeoContentBlock entryId={dtfEntry.id} title={editorialContent.primaryTitle} />
      <SeoContentBlock entryId={dtfEntry.id} mode="useCases" title={editorialContent.secondaryTitle} />
    </section>
  )
}

export default EditorialSection
