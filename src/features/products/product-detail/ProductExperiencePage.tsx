import { useMemo, useRef, useState } from 'react'
import type { ArtworkPreviewSummary, ArtworkUploadFlowState } from '../../artwork-upload'
import { resolveArtworkRuleForEntry } from '../../artwork-upload'
import { buildQuotePrefill } from '../../../catalog/adapters/quoteCartAdapter.mjs'
import { getContinueShoppingHref, getQuoteHref, publicRoutes } from '../../../lib/navigation'
import { resolveVisualAsset } from '../../../lib/visualAssets.mjs'
import type { CatalogCategoryKey, ConfiguratorField } from '../../../types/product'
import { ProductExperienceLayout } from './layouts/ProductExperienceLayout'
import { useProductDetailState } from './hooks/useProductDetailState'
import { useProductExperienceMotion } from './motion/useProductExperienceMotion'
import { ProductConfiguratorSection } from './sections/ProductConfiguratorSection'
import { NeonLightingStudySection } from './sections/NeonLightingStudySection'
import { MaterialDetailStudy } from './sections/MaterialDetailStudy'
import { ProductFaqSection } from './sections/ProductFaqSection'
import { ProductFinalCtaSection } from './sections/ProductFinalCtaSection'
import { ProductGallerySection } from './sections/ProductGallerySection'
import { ProductHeroSection } from './sections/ProductHeroSection'
import { ProductProcessSection } from './sections/ProductProcessSection'
import { ProductRecommendationsSection } from './sections/ProductRecommendationsSection'
import { ProductSpecsSection } from './sections/ProductSpecsSection'
import { ProductStickySummarySection } from './sections/ProductStickySummarySection'
import { ProductStorySection } from './sections/ProductStorySection'
import { ProductTemplateDownloads } from '../../print-templates'
import { ProductOptionAssetPanel } from '../../product-options'
import { formatArtworkAcceptanceStatus } from '../../artwork-upload/utils/formatArtworkAcceptance'
import {
  FrequentlyCombinedSection,
  InternalLinkGrid,
  RelatedGuidesSection,
  RelatedProductsSection,
  RelatedServicesSection,
  useDiscoverability,
} from '../../discoverability'
import { VehicleConfigurator } from '../../vehicle-configurator/VehicleConfigurator'
import { AutomotiveCinematicHero } from '../../vehicle-configurator/AutomotiveCinematicHero'
import { automotivePreviewEnabled, localOriginalsReviewEnabled } from '../../vehicle-configurator/automotivePreview'
import { useCmsPreviewDocument } from '../../cms-preview'
import { productExperienceContent } from './data/productExperienceContent'
import { resolveProductEditorialPreview } from './utils/resolveProductEditorialPreview.mjs'

type ProductExperiencePageProps = {
  category: CatalogCategoryKey
  initialProductId?: string
  allowedProductIds?: string[]
}

function getFieldDisplayValue(field: ConfiguratorField, value: string) {
  if (!value) {
    return null
  }

  if (field.type === 'select' || field.type === 'variant' || field.type === 'size') {
    return field.options.find((option) => option.value === value)?.label ?? value
  }

  if (field.type === 'quantity') {
    return `${value} uds`
  }

  if (field.type === 'meters') {
    return `${value} m`
  }

  if (field.type === 'area') {
    return `${value} m2`
  }

  return value
}

/**
 * Editable Zone: PRODUCT_DETAIL
 * Content: src/features/products/product-detail/data/productExperienceContent.ts
 * Visual component: src/features/products/product-detail/ProductExperiencePage.tsx
 */
export function ProductExperiencePage({
  category,
  initialProductId,
  allowedProductIds,
}: ProductExperiencePageProps) {
  const pageRef = useRef<HTMLElement | null>(null)
  const {
    pageConfig: basePageConfig,
    selectedProduct,
    displayEntry,
    optionDefinition,
    selectedFile,
    config,
    estimate,
    fieldErrors,
    message,
    contentTitle,
    contentEyebrow,
    contentDescription,
    handleConfigChange,
    handleAddQuoteToCart,
    handleFileChange,
    handlePrimaryAction,
    isDirectFlow,
  } = useProductDetailState(category, initialProductId, allowedProductIds)
  const previewExperienceContent = useCmsPreviewDocument(
    'src/features/products/product-detail/data/productExperienceContent.ts',
    productExperienceContent,
  )
  const pageConfig = useMemo(
    () => resolveProductEditorialPreview(basePageConfig, previewExperienceContent[category]),
    [basePageConfig, category, previewExperienceContent],
  )
  const [artworkState, setArtworkState] = useState<{
    metadata: ArtworkUploadFlowState['metadata']
    summary: ArtworkPreviewSummary | null
    acceptance: ArtworkUploadFlowState['acceptance']
    confirmed: boolean
  }>({
    metadata: null,
    summary: null,
    acceptance: null,
    confirmed: false,
  })

  useProductExperienceMotion(pageRef)

  const primaryHref = useMemo(() => getQuoteHref(category === 'accesorios' ? 'otro' : category), [category])
  const isVehicleQuoteFlow = category === 'rotulacion'
  const enabled = new Set(pageConfig.sections)
  const discoverability = useDiscoverability({ category, entry: displayEntry ?? selectedProduct })
  const summaryItems = useMemo(() => {
    if (!optionDefinition) {
      return []
    }

    return optionDefinition.fields
      .filter((field) => !['file', 'textarea'].includes(field.type) && !['product', 'notes'].includes(field.key))
      .map((field) => {
        const displayValue = getFieldDisplayValue(field, config[field.key] ?? '')

        if (!displayValue) {
          return null
        }

        return {
          label: field.label,
          value: displayValue,
        }
      })
      .filter(Boolean) as Array<{ label: string; value: string }>
  }, [config, optionDefinition])

  if (!selectedProduct || !displayEntry) {
    return null
  }

  const quotePrefill = buildQuotePrefill(displayEntry, config)
  const configuredQuoteHref = getQuoteHref(quotePrefill.serviceKey)
  const artworkRuleKey = optionDefinition?.prepressRuleKey ?? resolveArtworkRuleForEntry(displayEntry)
  const artworkGateBlocked =
    Boolean(selectedFile) &&
    !artworkState.confirmed &&
    !artworkState.acceptance?.designerHelpRequested
  const galleryFrames = optionDefinition
    ? pageConfig.galleryFrames.map((frame, index) => {
        const asset = optionDefinition.assetRequirements[index]
        if (!asset) {
          return frame
        }

        return {
          ...frame,
          assetFileName: asset.fileName,
          assetPath: resolveVisualAsset(asset.expectedPath),
          assetStatus: asset.status,
        }
      })
    : pageConfig.galleryFrames
  const secondaryHeroHref =
    category === 'rotulacion'
      ? publicRoutes.disenoGrafico
      : optionDefinition?.templateRuleKey
        ? publicRoutes.guia
        : publicRoutes.upload
  const primaryActionLabel = isDirectFlow ? 'Añadir al carrito' : 'Añadir a mi solicitud'
  const secondaryActionLabel = isDirectFlow ? 'Solicitar presupuesto' : 'Abrir formulario'
  const primaryActionDisabled = Boolean(isDirectFlow && (!estimate?.canAddToCart || artworkGateBlocked))
  const renderPrimaryActionButtons = () => (
    <>
      <button
        className="action-button"
        disabled={primaryActionDisabled}
        onClick={() => isDirectFlow
          ? handlePrimaryAction(artworkState.summary, artworkState.acceptance)
          : handleAddQuoteToCart()}
        type="button"
      >
        {primaryActionLabel}
      </button>
      <a className="action-button action-button-muted action-link-button" href={isDirectFlow ? primaryHref : configuredQuoteHref}>
        {secondaryActionLabel}
      </a>
    </>
  )

  return (
    <ProductExperienceLayout
      className={pageConfig.className}
      isQuoteFlow={!isDirectFlow}
      configurator={isVehicleQuoteFlow ? <VehicleConfigurator /> :
        enabled.has('configurator') ? (
          <ProductConfiguratorSection
            artworkRuleKey={artworkRuleKey}
            config={config}
            ctaArea={renderPrimaryActionButtons()}
            entry={displayEntry}
            fieldErrors={fieldErrors}
            fields={displayEntry.configuratorFields}
            hideProductField={Boolean(initialProductId)}
            onConfigChange={handleConfigChange}
            onArtworkStateChange={setArtworkState}
            onFileChange={handleFileChange}
            selectedFile={selectedFile}
            supportSections={pageConfig.supportSections}
          />
        ) : null
      }
      faq={enabled.has('faq') ? <ProductFaqSection entryId={selectedProduct.id} faqTitle={pageConfig.faqTitle} /> : null}
      finalCta={enabled.has('final-cta') ? <ProductFinalCtaSection content={isDirectFlow ? pageConfig.finalCta : {
        label: 'Siguiente paso',
        title: 'Prepara tu solicitud de presupuesto.',
        description: 'Comparte las opciones de tu proyecto para confirmar alcance, precio y plazo.',
        primaryLabel: 'Solicitar presupuesto',
        primaryHref: configuredQuoteHref,
      }} /> : null}
      gallery={
        enabled.has('gallery') ? (
          <>
            <ProductGallerySection frames={galleryFrames} />
          </>
        ) : null
      }
      motionStudy={category === 'neones' ? <NeonLightingStudySection /> : optionDefinition?.familyKey === 'dti' || optionDefinition?.familyKey === 'textile' || optionDefinition?.familyKey === 'stickers' ? <MaterialDetailStudy family={optionDefinition.familyKey} /> : null}
      hero={
        enabled.has('hero') && category === 'rotulacion' && (automotivePreviewEnabled() || localOriginalsReviewEnabled()) ? (
          <AutomotiveCinematicHero title={contentTitle} description={contentDescription} eyebrow={contentEyebrow} />
        ) : enabled.has('hero') ? (
          <ProductHeroSection
            description={contentDescription}
            eyebrow={contentEyebrow}
            heroVisual={optionDefinition ? (isDirectFlow ? optionDefinition.hero : {
              ...optionDefinition.hero,
              description: contentDescription,
              primaryCtaLabel: 'Configurar proyecto',
              secondaryCtaLabel: 'Solicitar presupuesto',
            }) : pageConfig.heroVisual ?? null}
            primaryHref={isVehicleQuoteFlow ? '#vehicle-configurator-title' : '#product-configurator'}
            secondaryHref={isDirectFlow ? secondaryHeroHref : configuredQuoteHref}
            stickerWords={pageConfig.heroStickerWords}
            title={contentTitle}
          />
        ) : null
      }
      pageRef={pageRef}
      process={enabled.has('process') ? <ProductProcessSection steps={pageConfig.processSteps} /> : null}
      recommendations={
        enabled.has('recommendations') ? (
          <ProductRecommendationsSection items={pageConfig.recommendations} />
        ) : null
      }
      discoverability={
        <>
          <RelatedServicesSection items={discoverability.upsell?.suggestions ?? discoverability.hub.relatedServices} />
          <RelatedProductsSection items={discoverability.hub.relatedProducts} />
          <FrequentlyCombinedSection bundles={discoverability.frequentlyCombined} />
          <RelatedGuidesSection items={discoverability.hub.relatedGuides} />
          <InternalLinkGrid items={discoverability.internalLinks} title="Siguiente lectura por intencion" />
        </>
      }
      optionAssets={optionDefinition ? <ProductOptionAssetPanel definition={optionDefinition} /> : null}
      specs={enabled.has('specs') ? <ProductSpecsSection entry={displayEntry} /> : null}
      stickySummary={
        enabled.has('sticky-summary') && !isVehicleQuoteFlow ? (
          <ProductStickySummarySection
            entry={displayEntry}
            estimate={estimate}
            message={message}
            summaryAction={renderPrimaryActionButtons()}
            summaryItems={[
              ...summaryItems,
              ...(artworkState.acceptance
                ? [{ label: 'Archivo', value: formatArtworkAcceptanceStatus(artworkState.acceptance) }]
                : []),
            ]}
            successLinks={
              isDirectFlow ? (
                <>
                  <a className="card-link" href={publicRoutes.carrito}>
                    Ir al carrito
                  </a>
                  <a className="card-link" href={getContinueShoppingHref()}>
                    Seguir comprando
                  </a>
                </>
              ) : (
                <>
                  <a className="card-link" href={publicRoutes.carrito}>
                    Ver mi solicitud
                  </a>
                  <a className="card-link" href={configuredQuoteHref}>
                    Abrir formulario
                  </a>
                  <a className="card-link" href={publicRoutes.contacto}>
                    Contactar
                  </a>
                </>
              )
            }
            summaryAccent={optionDefinition?.hero.accent}
            summaryTitle={
              displayEntry.purchaseMode === 'quote'
                ? 'Resumen orientativo'
                : displayEntry.purchaseMode === 'hybrid'
                  ? 'Presupuesto preparado'
                  : 'Presupuesto estimado'
            }
          />
        ) : null
      }
      templateDownloads={
        enabled.has('configurator') ? (
          <ProductTemplateDownloads
            description="Plantillas recomendadas por producto para preparar el archivo con corte, sangrado y zona segura antes del upload."
            ruleKey={optionDefinition?.templateRuleKey ?? artworkRuleKey}
            title="Descargar plantilla recomendada"
          />
        ) : null
      }
      story={enabled.has('story') ? <ProductStorySection blocks={pageConfig.storyBlocks} /> : null}
    />
  )
}

export default ProductExperiencePage
