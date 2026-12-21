import { useCmsPreviewDocument } from '../../features/cms-preview'
import { homeMetricsContent } from '../../content/homeContent'
import { resolveHomeMetricsPreview } from './resolveHomeMetricsPreview.mjs'
import MetricCard from '../../components/MetricCard'
import { homeStats } from './homeData'

/**
 * Editable Zone: HOME_METRICS
 * Content: src/content/homeContent.ts
 * Visual component: src/sections/home/MetricsSection.tsx
 */
function MetricsSection() {
  const previewMetrics = useCmsPreviewDocument(
    'src/content/homeContent.ts',
    homeMetricsContent,
    (document: { homeMetricsContent?: typeof homeMetricsContent }) => document.homeMetricsContent,
  )
  const displayedStats = resolveHomeMetricsPreview(homeStats, previewMetrics)

  return (
    <div aria-label="Resumen" className="stats-grid" data-animate="reveal" data-zone="HOME_METRICS">
      {displayedStats.map((stat) => (
        <MetricCard className="hover-lift premium-value-card cursor-interest" key={stat.label} label={stat.label} note={stat.note} value={stat.value} />
      ))}
    </div>
  )
}

export default MetricsSection
