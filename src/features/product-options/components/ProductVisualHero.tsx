import type { CSSProperties } from 'react'
import { handleSectionAnchor } from '../../../lib/sectionAnchors.mjs'
import { resolveVisualAsset } from '../../../lib/visualAssets.mjs'
import { getProductConceptImage } from '../../../lib/productConceptImages'
import type { ProductHeroVisual } from '../types/productOptions'

type ProductVisualHeroProps = {
  hero: ProductHeroVisual
  primaryHref?: string
  secondaryHref?: string
}

export function ProductVisualHero({ hero, primaryHref, secondaryHref }: ProductVisualHeroProps) {
  const image = resolveVisualAsset(hero.asset.expectedPath)
  const concept = hero.asset.status === 'mock' && image ? getProductConceptImage(image) : null
  const style = {
    '--product-hero-accent': hero.accent,
    '--product-hero-image': image ? `url("${image}")` : 'none',
  } as CSSProperties

  return (
    <section className="product-visual-hero content-card" data-product-reveal style={style}>
      <div className="product-visual-hero__main">
        <div className="product-visual-hero__copy">
          <p className="eyebrow type-kicker">{hero.eyebrow}</p>
          <h1 className="section-title type-condensed">{hero.title}</h1>
          <p className="product-visual-hero__claim">{hero.claim}</p>
          <p className="section-copy">{hero.description}</p>
          <div className="catalog-cta-row">
            {primaryHref ? (
              <a
                className="action-button action-link-button"
                href={primaryHref}
                onClick={(event) => handleSectionAnchor(
                  event,
                  primaryHref,
                  document,
                  window.matchMedia('(prefers-reduced-motion: reduce)').matches,
                )}
              >
                {hero.primaryCtaLabel}
              </a>
            ) : null}
            {secondaryHref && hero.secondaryCtaLabel ? (
              <a className="action-button action-button-muted action-link-button" href={secondaryHref}>
                {hero.secondaryCtaLabel}
              </a>
            ) : null}
          </div>
        </div>
        <div className="product-visual-hero__visual" data-status={hero.asset.status}>
          <div className="product-visual-hero__backdrop" aria-hidden="true" data-overlay-reveal />
          <div className="product-visual-hero__grid" aria-hidden="true" />
          <div className="product-visual-hero__glow" aria-hidden="true" data-overlay-reveal />
          <div className="product-visual-hero__image" aria-hidden="true" data-parallax data-parallax-strength="5">
            {concept && <img alt="" src={concept.image} srcSet={concept.sources} sizes="(max-width: 760px) 80vw, 40vw" width="1600" height="900" decoding="async" />}
          </div>
          <div className="product-visual-hero__asset-card">
            <p className="section-label">{hero.asset.label}</p>
            <strong>{!image ? 'Imagen pendiente' : hero.asset.status === 'mock' ? 'Concepto visual provisional' : 'Referencia principal del producto'}</strong>
            <span>{!image ? 'La imagen de referencia aún no está disponible.' : hero.asset.status === 'mock' ? 'No representa un trabajo de Ridaos; pendiente de sustituir por fotografía original autorizada.' : 'Preparado para configuracion, revision y produccion.'}</span>
            <p>{hero.asset.purpose}</p>
          </div>
        </div>
      </div>
      <div className="product-visual-hero__benefits">
        {hero.benefitChips.map((chip) => (
          <article className="product-visual-hero__benefit" key={chip}>
            <span className="product-visual-hero__benefit-line" aria-hidden="true" />
            <strong>{chip}</strong>
          </article>
        ))}
      </div>
    </section>
  )
}
