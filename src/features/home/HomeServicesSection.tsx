import { getProductPageHref, getPublicHref } from '../../lib/navigation'
import './homeServices.css'

const services = [
  {
    number: '01',
    name: 'DTI Innuro',
    description: 'Transfer textil por metro, con configurador y precio visible.',
    action: 'Configurar DTI',
    href: getProductPageHref('dtf'),
    accent: 'acid',
    mode: 'Compra directa',
    visual: 'transfer',
  },
  {
    number: '02',
    name: 'Pegatinas',
    description: 'Formatos y acabados personalizables para tu idea.',
    action: 'Ver pegatinas',
    href: getProductPageHref('productoPegatinas'),
    accent: 'teal',
    mode: 'Configura opciones',
    visual: 'stickers',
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
  },
  {
    number: '08',
    name: 'Textil personalizado',
    description: 'Prendas y soluciones textiles personalizadas.',
    action: 'Explorar textil',
    href: getProductPageHref('productoTextil'),
    accent: 'acid',
    mode: 'Configura opciones',
    visual: 'textile',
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
  },
] as const

function HomeServicesSection() {
  return (
    <section aria-labelledby="home-services-title" className="home-services content-section" data-zone="HOME_SERVICES">
      <header className="home-services__heading">
        <p className="home-services__eyebrow">Impresión · rotulación · diseño</p>
        <h2 id="home-services-title">Tu idea, lista para hacerse visible.</h2>
        <p>Configura los productos disponibles o cuéntanos el alcance del proyecto para preparar una propuesta.</p>
      </header>

      <div className="home-services__grid">
        {services.map((service) => (
          <a
            className="home-service-card cinema-card"
            data-accent={service.accent}
            data-visual={service.visual}
            data-cursor="interest"
            href={service.href}
            key={service.number}
          >
            <div className="home-service-card__topline">
              <span className="home-service-card__number">{service.number}</span>
              <span className="cinema-badge">{service.mode}</span>
            </div>
            <div aria-hidden="true" className="home-service-card__visual">
              <span className="home-service-card__visual-mark" />
              <span className="home-service-card__visual-line" />
              <span className="home-service-card__visual-code">RP / {service.number}</span>
            </div>
            <div className="home-service-card__copy">
              <h3>{service.name}</h3>
              <p>{service.description}</p>
              <span className="home-service-card__action">{service.action}<span aria-hidden="true"> ↗</span></span>
            </div>
          </a>
        ))}
      </div>
    </section>
  )
}

export default HomeServicesSection
