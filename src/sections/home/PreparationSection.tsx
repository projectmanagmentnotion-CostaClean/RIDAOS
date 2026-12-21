import ConversionTrustBlock from '../../components/ConversionTrustBlock'
import UploadGuidanceBlock from '../../components/UploadGuidanceBlock'
import { dtfEntry } from '../../catalog/products/dtf'
import { homePreparationContent } from '../../content/homeContent'
import { useCmsPreviewDocument } from '../../features/cms-preview'
import { resolveHomePreparationPreview } from './resolveHomePreparationPreview.mjs'

/**
 * Editable Zone: HOME_PREPARATION
 * Content: src/content/homeContent.ts
 * Visual component: src/sections/home/PreparationSection.tsx
 */
function PreparationSection() {
  const previewPreparation = useCmsPreviewDocument(
    'src/content/homeContent.ts',
    homePreparationContent,
    (document: { homePreparationContent?: typeof homePreparationContent }) => document.homePreparationContent,
  )
  const preparationContent = resolveHomePreparationPreview(homePreparationContent, previewPreparation)

  return (
    <section className="content-section content-grid-two" data-animate="reveal" data-zone="HOME_PREPARATION">
      <UploadGuidanceBlock entryId={dtfEntry.id} title={preparationContent.uploadTitle} />
      <ConversionTrustBlock entryId={dtfEntry.id} title={preparationContent.trustTitle} />
    </section>
  )
}

export default PreparationSection
