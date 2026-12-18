import PageShell from '../../../../components/PageShell'
import type { ReactNode, RefObject } from 'react'
import { CommercialDetailDisclosure } from './CommercialDetailDisclosure'

type ProductExperienceLayoutProps = {
  pageRef: RefObject<HTMLElement | null>
  className?: string
  isQuoteFlow?: boolean
  hero: ReactNode
  gallery?: ReactNode
  motionStudy?: ReactNode
  configurator: ReactNode
  stickySummary: ReactNode
  templateDownloads?: ReactNode
  optionAssets?: ReactNode
  specs?: ReactNode
  story?: ReactNode
  process?: ReactNode
  recommendations?: ReactNode
  discoverability?: ReactNode
  faq?: ReactNode
  finalCta?: ReactNode
}

export function ProductExperienceLayout({
  pageRef,
  className,
  isQuoteFlow = false,
  hero,
  gallery,
  motionStudy,
  configurator,
  stickySummary,
  templateDownloads,
  optionAssets,
  specs,
  story,
  process,
  recommendations,
  discoverability,
  faq,
  finalCta,
}: ProductExperienceLayoutProps) {
  return (
    <PageShell className={`premium-page product-experience-page${className ? ` ${className}` : ''}`} ref={pageRef}>
      {hero}
      <div className={`split-grid immersive-grid product-layout product-experience-layout${isQuoteFlow ? ' product-experience-layout--quote' : ''}`}>
        {configurator}
        {stickySummary}
      </div>
      {motionStudy}
      <div className="commercial-details" role="group" aria-label="Información del producto y servicio">
        <CommercialDetailDisclosure title="Imágenes y referencias">{gallery}</CommercialDetailDisclosure>
        <CommercialDetailDisclosure title="Preparación de archivos y recursos">{templateDownloads || optionAssets ? <>{templateDownloads}{optionAssets}</> : null}</CommercialDetailDisclosure>
        <CommercialDetailDisclosure title="Materiales, condiciones y características">{specs}</CommercialDetailDisclosure>
        <CommercialDetailDisclosure title="Aplicaciones y detalles">{story}</CommercialDetailDisclosure>
        <CommercialDetailDisclosure title="Proceso de trabajo">{process}</CommercialDetailDisclosure>
        <CommercialDetailDisclosure title="Preguntas frecuentes y ayuda">{faq}</CommercialDetailDisclosure>
        <CommercialDetailDisclosure title="Productos y servicios relacionados">{recommendations || discoverability ? <>{recommendations}{discoverability}</> : null}</CommercialDetailDisclosure>
      </div>
      {finalCta}
    </PageShell>
  )
}
