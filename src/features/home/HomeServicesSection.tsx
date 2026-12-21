import { useMemo } from 'react'
import { homeServicesContent } from '../../content/homeContent'
import { useCmsPreviewDocument } from '../cms-preview'
import { resolveHomeServicesPreview } from './resolveHomeServicesPreview.mjs'
import { getProductPageHref, getPublicHref } from '../../lib/navigation'
import { pilotConcepts } from '../../lib/pilotConcepts'
import { responsivePilot } from '../../lib/responsivePilot'
import { ppfConceptImage, ppfConceptSources } from '../../lib/responsivePpf'
import './homeServices.css'

const parallaxVisuals = new Set<string>(['transfer', 'stickers', 'van', 'wrapping', 'ppf', 'commercial', 'lighted', 'textile'])

const services: Array<{
  number: string
  name: string
  description: string
  action: string
  href: string
  accent: string
  mode: string
  visual: string
  image?: string
}> = [
  {
    number: '01',
    name: 'DTI Innuro',
    description: 'Transfer textil por metro, con configurador y precio visible.',
    action: 'Configurar DTI',
    href: getProductPageHref('dtf'),
    accent: 'acid',
    mode: 'Compra directa',
    visual: 'transfer',
    image: pilotConcepts.dti,
  },
  {
    number: '02',
    name: 'Pegatinas',
    description: 'Explora formatos y acabados para preparar tu propuesta.',
    action: 'Ver pegatinas',
    href: getProductPageHref('productoPegatinas'),
    accent: 'teal',
    mode: 'Presupuesto',
    visual: 'stickers',
    image: pilotConcepts.stickers,
  },
  {
    number: '03',
    name: 'Furgonetas',
    description: 'Rotulación a medida con solicitud de presupuesto.',
    action: 'Configurar vehículo',
    href: getProductPageHref('productoRotulacion'),
    accent: 'plum',
    mode: 'Presupuesto',
    visual: 'van',
    image: pilotConcepts.van,
  },
  {
    number: '04',
    name: 'Wrapping de vehículos',
    description: 'Cuéntanos qué quieres transformar y pide una propuesta.',
    action: 'Solicitar presupuesto',
    href: '#/servicios/wrapping',
    accent: 'teal',
    mode: 'Presupuesto',
    visual: 'wrapping',
    image: pilotConcepts.wrapping,
  },
  {
    number: '05',
    name: 'Protección PPF',
    description: 'Consulta tu proyecto con el equipo para definir el alcance.',
    action: 'Consultar proyecto',
    href: '#/servicios/ppf',
    accent: 'acid',
    mode: 'Presupuesto',
    visual: 'ppf',
    image: ppfConceptImage,
  },
  {
    number: '06',
    name: 'Rotulación comercial',
    description: 'Una entrada clara para materiales y proyectos de negocio.',
    action: 'Ver servicios',
    href: '#/servicios/rotulacion-comercial',
    accent: 'plum',
    mode: 'Presupuesto',
    visual: 'commercial',
    image: pilotConcepts.signage,
  },
  {
    number: '07',
    name: 'Rótulos luminosos',
    description: 'Explora opciones de rotulación luminosa para tu espacio.',
    action: 'Ver opciones',
    href: getPublicHref('neones'),
    accent: 'teal',
    mode: 'Presupuesto',
    visual: 'lighted',
    image: '/assets/editorial/neons/neon-light-form-concept-r01.jpg',
  },
  {
    number: '08',
    name: 'Textil personalizado',
    description: 'Prendas y soluciones textiles personalizadas.',
    action: 'Explorar textil',
    href: getProductPageHref('productoTextil'),
    accent: 'acid',
    mode: 'Presupuesto',
    visual: 'textile',
    image: pilotConcepts.textile,
  },
  {
    number: '09',
    name: 'Diseño gráfico',
    description: 'Desde la idea y el archivo hasta una propuesta lista para producir.',
    action: 'Consultar diseño',
    href: '#/servicios/diseno-grafico',
    accent: 'plum',
    mode: 'Presupuesto',
    visual: 'graphic',
    image: '/assets/editorial/graphic-design/graphic-design-studio-concept-r01.svg',
  },
  {
    number: '10',
    name: 'Lonas y cartelería',
    description: 'Gran formato y soportes para comunicar en espacios físicos.',
    action: 'Explorar gran formato',
    href: '#/servicios/lonas-carteleria',
    accent: 'teal',
    mode: 'Presupuesto',
    visual: 'banners',
    image: '/assets/editorial/large-format/large-format-banner-concept-r01.svg',
  },
  {
    number: '11',
    name: 'Escaparates',
    description: 'Vinilo y comunicación visual para superficies de cristal.',
    action: 'Plantear escaparate',
    href: '#/servicios/escaparates',
    accent: 'acid',
    mode: 'Presupuesto',
    visual: 'storefront',
    image: '/assets/editorial/storefronts/storefront-glass-concept-r01.svg',
  },
] as const

const serviceCollections = [
  { title: 'Productos y vehículos', description: 'Explora el producto o define el alcance de tu vehículo.', items: services.slice(0, 3), featured: true },
  { title: 'Vehículos y espacios', description: 'Acabados para transformar superficies y comunicar en el espacio.', items: services.slice(3, 7), featured: false },
  { title: 'Impresión y diseño', description: 'Da forma a prendas, piezas impresas y propuestas gráficas.', items: services.slice(7), featured: false },
]

function HomeServicesSection() {
  const previewServicesContent = useCmsPreviewDocument(
    'src/content/homeContent.ts',
    homeServicesContent,
    (document: { homeServicesContent?: typeof homeServicesContent }) => document.homeServicesContent,
  )
  const servicesContent = useMemo(
    () => resolveHomeServicesPreview(homeServicesContent, previewServicesContent),
    [previewServicesContent],
  )
  const displayedCollections = useMemo(() => serviceCollections.map((collection, index) => {
    const copy = servicesContent.collections[index]
    return {
      ...collection,
      title: copy?.title ?? collection.title,
      description: copy?.description ?? collection.description,
      items: collection.items.map((service) => {
        const serviceCopy = servicesContent.services.find((item) => item.number === service.number)
        return serviceCopy ? { ...service, name: serviceCopy.name, description: serviceCopy.description } : service
      }),
    }
  }), [servicesContent])

  return (
    <section aria-labelledby="home-services-title" className="home-services content-section" data-zone="HOME_SERVICES">
      <header className="home-services__heading">
        <p className="home-services__eyebrow">{servicesContent.eyebrow}</p>
        <h2 id="home-services-title">{servicesContent.title}</h2>
        <p>{servicesContent.description}</p>
        <p className="home-services__concept-note">Las imágenes de esta selección son conceptos visuales provisionales; no representan trabajos de clientes.</p>
      </header>

      {displayedCollections.map((collection) => {
        const cards = <div className="home-services__grid">
          {collection.items.map((service) => (
            <a
              className="home-service-card cinema-card"
              data-accent={service.accent}
              data-has-image={service.image ? 'true' : undefined}
              data-visual={service.visual}
              data-cursor="interest"
              href={service.href}
              key={service.number}
            >
              <div className="home-service-card__topline">
                <span className="cinema-badge">{service.mode}</span>
              </div>
              <div aria-hidden="true" className="home-service-card__visual">
                {service.image ? (
                  <div
                    className="home-service-card__image-layer"
                    data-parallax={parallaxVisuals.has(service.visual) ? '' : undefined}
                    data-parallax-strength="3"
                  >
                    <img alt="" className="home-service-card__image" loading="lazy" decoding="async" src={service.image}
                      srcSet={service.image === ppfConceptImage ? ppfConceptSources : responsivePilot(service.image)} sizes="(max-width: 700px) 40vw, (max-width: 1100px) 35vw, 25vw" />
                  </div>
                ) : null}
                <span className="home-service-card__visual-mark" />
                <span className="home-service-card__visual-line" />
              </div>
              <div className="home-service-card__copy">
                <h4>{service.name}</h4>
                <p>{service.description}</p>
                <span className="home-service-card__action">{service.action}<span aria-hidden="true"> ↗</span></span>
              </div>
            </a>
          ))}
        </div>

        if (collection.featured) {
          return <section className="home-services__collection home-services__collection--featured" key={collection.title}>
            <header className="home-services__collection-heading">
              <h3>{collection.title}</h3>
              <p>{collection.description}</p>
            </header>
            {cards}
          </section>
        }

        return <details className="home-services__collection home-services__collection--disclosure" key={collection.title}>
          <summary className="home-services__collection-summary">
            <span className="home-services__collection-summary-title">
              <span className="home-services__collection-heading">
                <h3 className="home-services__collection-title">{collection.title}</h3>
                <span className="home-services__collection-count">{collection.items.length} servicios</span>
              </span>
              <span className="home-services__collection-description">{collection.description}</span>
            </span>
          </summary>
          {cards}
        </details>
      })}
    </section>
  )
}

export default HomeServicesSection
