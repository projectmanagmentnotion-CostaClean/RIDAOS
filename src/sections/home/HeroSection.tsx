import { getPublicCtaHref } from '../../lib/navigation'
import { handleSectionAnchor } from '../../lib/sectionAnchors.mjs'
import { homeHeroContent } from '../../content/homeContent'
import { useCmsPreviewDocument } from '../../features/cms-preview'
import './homeEditorialHero.css'

/** Static editorial still keeps the message and both conversion paths visible at first paint. */
function HeroSection() {
  const heroContent = useCmsPreviewDocument(
    'src/content/homeContent.ts',
    homeHeroContent,
    (document: { homeHeroContent?: typeof homeHeroContent }) => document.homeHeroContent,
  )

  return (
    <section aria-labelledby="home-hero-title" className="home-editorial-hero" data-zone="HOME_HERO">
      <picture className="home-editorial-hero__picture">
        <source media="(max-width: 640px)" sizes="max(100vw, 35rem, 76svh)" srcSet="/assets/editorial/home/home-hero-industrial-concept-r01-portrait-480.webp 480w, /assets/editorial/home/home-hero-industrial-concept-r01-portrait-753.webp 753w" type="image/webp" />
        <img
          alt=""
          className="home-editorial-hero__image"
          fetchPriority="high"
          height={941}
          src="/assets/editorial/home/home-hero-industrial-concept-r01.jpg"
          srcSet="/assets/editorial/home/home-hero-industrial-concept-r01-640.webp 640w, /assets/editorial/home/home-hero-industrial-concept-r01-1024.webp 1024w, /assets/editorial/home/home-hero-industrial-concept-r01-1672.webp 1672w"
          sizes="max(100vw, min(104rem, max(68rem, 157svh)))"
          width={1672}
        />
      </picture>
      <div aria-hidden="true" className="home-editorial-hero__shade" />
      <div className="home-editorial-hero__content">
        <p className="home-editorial-hero__eyebrow">{heroContent.fallbackEyebrow}</p>
        <h1 id="home-hero-title">{heroContent.titleLineOne}<br /><span>{heroContent.titleLineTwo}</span></h1>
        <p className="home-editorial-hero__intro">{heroContent.fallbackDescription}</p>
        <div className="home-editorial-hero__actions">
          <a className="cinema-button cinema-button--primary" href={getPublicCtaHref('catalogo')}>{heroContent.primaryCtaLabel} <span aria-hidden="true">↗</span></a>
          <a className="cinema-button cinema-button--quiet" href={getPublicCtaHref('presupuesto')}>{heroContent.secondaryCtaLabel}</a>
        </div>
        <a className="home-editorial-hero__dti-link" href="#/producto/dti-por-metro">Comprar DTI Innuro por metro <span aria-hidden="true">↗</span></a>
        <span className="home-editorial-hero__caption">Concepto visual provisional · no representa un trabajo realizado por Ridaos</span>
      </div>
      <a
        aria-label="Explorar servicios"
        className="home-editorial-hero__scroll"
        href="#home-services-title"
        onClick={(event) => handleSectionAnchor(
          event,
          '#home-services-title',
          document,
          window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        )}
      >
        Explorar servicios <span aria-hidden="true">↓</span>
      </a>
    </section>
  )
}

export default HeroSection
