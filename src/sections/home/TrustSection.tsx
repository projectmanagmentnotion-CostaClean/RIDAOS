import SectionHeader from '../../components/SectionHeader'
import TrustGrid from '../../components/TrustGrid'
import { homeTrustContent } from '../../content/homeContent'
import { useCmsPreviewDocument } from '../../features/cms-preview'
import { resolveHomeTrustPreview } from './resolveHomeTrustPreview.mjs'

/**
 * Editable Zone: HOME_TRUST
 * Content: src/content/homeContent.ts
 * Visual component: src/sections/home/TrustSection.tsx
 */
function TrustSection() {
  const previewTrust = useCmsPreviewDocument(
    'src/content/homeContent.ts',
    homeTrustContent,
    (document: { homeTrustContent?: typeof homeTrustContent }) => document.homeTrustContent,
  )
  const trustContent = resolveHomeTrustPreview(homeTrustContent, previewTrust)

  return (
    <section className="content-section" data-animate="reveal" data-zone="HOME_TRUST">
      <SectionHeader eyebrow={trustContent.eyebrow} title={trustContent.title} />
      <TrustGrid />
    </section>
  )
}

export default TrustSection
