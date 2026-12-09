import { getPublicCtaHref } from '../../lib/navigation'
import { handleSectionAnchor } from '../../lib/sectionAnchors.mjs'
import './homeEditorialHero.css'

/** Static editorial still keeps the message and both conversion paths visible at first paint. */
function HeroSection() {
  return (
    <section aria-labelledby="home-hero-title" className="home-editorial-hero" data-zone="HOME_HERO">
      <img
        alt=""
        className="home-editorial-hero__image"
        fetchPriority="high"
        height={1080}
        src="/assets/editorial/home/home-hero-industrial-concept-r01.jpg"
        width={1920}
      />
      <div aria-hidden="true" className="home-editorial-hero__shade" />
      <div className="home-editorial-hero__content">
        <p className="home-editorial-hero__eyebrow">Impresión · rotulación · diseño</p>
        <h1 id="home-hero-title">Ideas que toman forma.<br /><span>Marcas que se hacen ver.</span></h1>
        <p className="home-editorial-hero__intro">DTI por metro, productos gráficos y proyectos de rotulación. Elige una compra directa o cuéntanos qué necesitas.</p>
        <div className="home-editorial-hero__actions">
          <a className="cinema-button cinema-button--primary" href={getPublicCtaHref('catalogo')}>Ver catálogo <span aria-hidden="true">↗</span></a>
          <a className="cinema-button cinema-button--quiet" href={getPublicCtaHref('presupuesto')}>Solicitar presupuesto</a>
        </div>
        <span className="home-editorial-hero__caption">Concepto visual provisional · no representa un trabajo realizado por Ridaos</span>
      </div>
      <a
        aria-label="Explorar los servicios"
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
