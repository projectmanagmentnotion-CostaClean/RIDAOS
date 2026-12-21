import ProcessSteps from '../../components/ProcessSteps'
import { homeProcessContent } from '../../content/homeContent'
import { useCmsPreviewDocument } from '../../features/cms-preview'
import { resolveHomeProcessPreview } from './resolveHomeProcessPreview.mjs'
import SectionHeader from '../../components/SectionHeader'

/**
 * Editable Zone: HOME_PROCESS
 * Content: src/content/homeContent.ts
 * Visual component: src/sections/home/ProcessSection.tsx
 */
function ProcessSection() {
  const previewProcess = useCmsPreviewDocument(
    'src/content/homeContent.ts',
    homeProcessContent,
    (document: { homeProcessContent?: typeof homeProcessContent }) => document.homeProcessContent,
  )
  const processContent = resolveHomeProcessPreview(homeProcessContent, previewProcess)

  return (
    <section className="content-section" data-animate="reveal" data-scene="VEHICLE_WRAP_TRANSITION" data-zone="HOME_PROCESS">
      <SectionHeader eyebrow={processContent.eyebrow} title={processContent.title} />
      <ProcessSteps />
    </section>
  )
}

export default ProcessSection
