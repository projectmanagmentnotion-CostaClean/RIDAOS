import { useMemo, useState } from 'react'
import PageShell from '../../components/PageShell'
import { businessContact } from '../../config/businessContact.mjs'
import { getQuoteHref, publicRoutes } from '../../lib/navigation'
import { responsivePilot } from '../../lib/responsivePilot'
import { ppfConceptImage, ppfConceptSources } from '../../lib/responsivePpf'
import { StorefrontComparison, WrappingComparison } from './WrappingComparison'
import { PpfCoverageOverlay } from './PpfCoverageOverlay'
import { AutomotiveConceptGallery } from '../vehicle-configurator/AutomotiveConceptGallery'
import { automotivePreviewEnabled, localOriginalsReviewEnabled } from '../vehicle-configurator/automotivePreview'
import './serviceEditorial.css'

export type EditorialServiceKey = 'wrapping' | 'ppf' | 'rotulacion-comercial' | 'escaparates' | 'lonas-carteleria' | 'diseno-grafico'
type ServiceComposition = 'vehicle' | 'precision' | 'architecture' | 'glass' | 'large-format' | 'studio'

type ServiceEditorial = {
  key: EditorialServiceKey
  service: string
  composition: ServiceComposition
  eyebrow: string
  title: string
  description: string
  visualTitle: string
  visualNote: string
  visualSrc?: string
  baseVisualSrc?: string
  cta: string
  detailTitle: string
  detailCopy: string
  nextSteps: string[]
  decisionLabel: string
  decisions: { label: string; detail: string }[]
}

const serviceEditorials: Record<EditorialServiceKey, ServiceEditorial> = {
  wrapping: {
    key: 'wrapping', service: 'wrapping', composition: 'vehicle', eyebrow: 'Vehículo particular · propuesta a medida',
    title: 'Un acabado nuevo para tu vehículo.',
    description: 'Cuéntanos qué vehículo quieres transformar, qué acabado tienes en mente y qué resultado buscas. El alcance se concreta en una propuesta.',
    visualTitle: 'Cambio de acabado', visualNote: 'Concepto visual provisional; no representa un vehículo ni un trabajo realizado por Ridaos.', visualSrc: '/assets/editorial/pilot-concepts/wrapping-concept-r01.webp',
    cta: 'Pedir propuesta de wrapping', detailTitle: 'Primero, el vehículo. Después, el acabado.',
    detailCopy: 'La propuesta parte del modelo, el estado del soporte y el acabado que quieres explorar. Los materiales, la instalación y la viabilidad se confirman al revisar el proyecto.',
    nextSteps: ['Modelo y año del vehículo', 'Acabado o referencia visual', 'Zona y alcance que quieres consultar'],
    decisionLabel: 'Acabado que quieres explorar',
    decisions: [
      { label: 'Color', detail: 'Describe el tono y la combinación que tienes en mente.' },
      { label: 'Textura', detail: 'Comparte una referencia del acabado visual que buscas.' },
      { label: 'Orientación', detail: 'Podemos revisar contigo las opciones cuando conozcamos el vehículo.' },
    ],
  },
  ppf: {
    key: 'ppf', service: 'ppf', composition: 'precision', eyebrow: 'PPF · alcance por valorar',
    title: 'Protección PPF, definida para tu proyecto.',
    description: 'Indica qué zonas quieres consultar o pide orientación si todavía no lo tienes claro. La compatibilidad y el alcance exactos se revisan con el instalador.',
    visualTitle: 'Mapa conceptual de consulta', visualNote: 'Las zonas son referencias para la conversación; no constituyen una especificación técnica ni una promesa de cobertura. Imagen conceptual provisional; no es un trabajo de Ridaos.', visualSrc: ppfConceptImage,
    cta: 'Consultar PPF', detailTitle: 'Una consulta técnica antes de cerrar el alcance.',
    detailCopy: 'El vehículo, la superficie y las zonas de interés se revisan antes de proponer una solución. No se asignan materiales, prestaciones ni garantías desde esta página.',
    nextSteps: ['Modelo y año del vehículo', 'Zonas de interés', 'Fotos de referencia, si te resulta útil'],
    decisionLabel: 'Zona que quieres consultar',
    decisions: [
      { label: 'Zona frontal', detail: 'Indica qué superficies delanteras te interesa revisar.' },
      { label: 'Zona lateral', detail: 'Describe los laterales y las zonas de impacto que te preocupan.' },
      { label: 'Quiero orientación', detail: 'La cobertura se definirá después de revisar el vehículo.' },
    ],
  },
  'rotulacion-comercial': {
    key: 'rotulacion-comercial', service: 'rotulacion-comercial', composition: 'architecture', eyebrow: 'Rotulación comercial · negocios',
    title: 'Tu espacio también habla de tu marca.',
    description: 'Prepara una propuesta para rotulación de negocio, con el soporte y el alcance por concretar tras conocer el espacio.',
    visualTitle: 'Espacio comercial', visualNote: 'Concepto visual provisional; no representa un comercio ni una instalación real de Ridaos.', visualSrc: '/assets/editorial/pilot-concepts/signage-concept-r01.webp',
    cta: 'Consultar rotulación comercial', detailTitle: 'La propuesta empieza por entender el lugar.',
    detailCopy: 'Comparte el tipo de espacio, las medidas que conozcas y el objetivo de comunicación. La solución, los materiales y cualquier instalación se valoran para cada proyecto.',
    nextSteps: ['Tipo de negocio y soporte', 'Medidas aproximadas', 'Ubicación y referencias del espacio'],
    decisionLabel: 'Espacio que quieres rotular',
    decisions: [
      { label: 'Fachada', detail: 'Comparte medidas aproximadas y una vista del acceso.' },
      { label: 'Superficie interior', detail: 'Describe el soporte y el mensaje que quieres mostrar.' },
      { label: 'Otro soporte', detail: 'Indica dónde se colocaría y qué uso tendrá.' },
    ],
  },
  escaparates: {
    key: 'escaparates', service: 'escaparates', composition: 'glass', eyebrow: 'Escaparates · comunicación en cristal',
    title: 'Haz sitio a una nueva idea en tu escaparate.',
    description: 'Cuéntanos qué quieres comunicar, qué superficie tienes y si ya cuentas con diseño o necesitas prepararlo.',
    visualTitle: 'Estudio de escaparate', visualNote: 'Ilustración conceptual provisional de vinilo sobre cristal; no representa un comercio ni un trabajo terminado.', visualSrc: '/assets/editorial/storefronts/storefront-glass-concept-r01.svg',
    baseVisualSrc: '/assets/editorial/storefronts/storefront-glass-neutral-r01.svg',
    cta: 'Plantear mi escaparate', detailTitle: 'Una propuesta pensada para el espacio real.',
    detailCopy: 'La lectura del cristal, las medidas y el mensaje determinan el planteamiento. Los materiales, la colocación y el alcance se confirman después de revisar la referencia.',
    nextSteps: ['Foto o descripción del cristal', 'Ancho y alto aproximados', 'Mensaje, marca o fecha de campaña'],
    decisionLabel: 'Objetivo del escaparate',
    decisions: [
      { label: 'Comunicar una campaña', detail: 'Indica el mensaje y las fechas previstas.' },
      { label: 'Revisar el diseño', detail: 'Comparte el diseño existente y el tamaño del cristal.' },
      { label: 'Explorar una propuesta', detail: 'Describe el espacio y lo que quieres comunicar.' },
    ],
  },
  'lonas-carteleria': {
    key: 'lonas-carteleria', service: 'carteleria', composition: 'large-format', eyebrow: 'Lonas y cartelería · gran formato',
    title: 'Un mensaje claro, en el formato que necesita.',
    description: 'Lonas y cartelería se preparan como propuesta según medidas, uso y acabado. Comparte lo que ya tengas definido.',
    visualTitle: 'Composición de gran formato', visualNote: 'Ilustración conceptual de una lona; no muestra una pieza producida ni instalada por Ridaos.', visualSrc: '/assets/editorial/large-format/large-format-banner-concept-r01.svg',
    cta: 'Pedir propuesta de gran formato', detailTitle: 'Medida, soporte y contexto.',
    detailCopy: 'La propuesta se ajusta a las dimensiones, el uso previsto y la confección necesaria. El precio y los plazos se confirman después de revisar esos datos.',
    nextSteps: ['Ancho y alto aproximados', 'Interior o exterior', 'Confección o acabado, si ya lo conoces'],
    decisionLabel: 'Pieza que necesitas',
    decisions: [
      { label: 'Lona', detail: 'Indica medidas, ubicación y forma de colocación.' },
      { label: 'Cartelería', detail: 'Describe el soporte, tamaño y entorno de uso.' },
      { label: 'Necesito asesoramiento', detail: 'Comparte el mensaje y el lugar donde se verá.' },
    ],
  },
  'diseno-grafico': {
    key: 'diseno-grafico', service: 'diseno-grafico', composition: 'studio', eyebrow: 'Diseño gráfico · briefing creativo',
    title: 'Demos forma a la idea antes de producirla.',
    description: 'Comparte tu objetivo, el material que ya existe y dónde se aplicará. El alcance de diseño se define contigo en una propuesta.',
    visualTitle: 'Mesa de trabajo conceptual', visualNote: 'Ilustración conceptual de una composición gráfica; no es un portfolio de proyectos de clientes.', visualSrc: '/assets/editorial/graphic-design/graphic-design-studio-concept-r01.svg',
    cta: 'Consultar diseño gráfico', detailTitle: 'Una dirección clara para el siguiente paso.',
    detailCopy: 'La primera conversación ordena objetivo, formatos, piezas y material de partida. No mostramos casos de clientes hasta contar con trabajos y permisos autorizados.',
    nextSteps: ['Objetivo y público', 'Formatos o piezas que necesitas', 'Logo, boceto o referencias disponibles'],
    decisionLabel: 'Punto de partida creativo',
    decisions: [
      { label: 'Diseño desde cero', detail: 'Describe el objetivo, el público y las piezas necesarias.' },
      { label: 'Adaptar un diseño', detail: 'Indica qué material tienes y qué formatos necesitas.' },
      { label: 'Revisar un archivo', detail: 'Explica el soporte final y las dudas que quieres resolver.' },
    ],
  },
}

const relatedServices: Record<EditorialServiceKey, { label: string; href: string }[]> = {
  wrapping: [{ label: 'Protección PPF', href: publicRoutes.ppf }, { label: 'Rotulación de furgonetas', href: publicRoutes.productoRotulacion }],
  ppf: [{ label: 'Wrapping de vehículos', href: publicRoutes.wrapping }, { label: 'Rotulación de furgonetas', href: publicRoutes.productoRotulacion }],
  'rotulacion-comercial': [{ label: 'Escaparates', href: publicRoutes.escaparates }, { label: 'Rótulos luminosos', href: publicRoutes.neones }],
  escaparates: [{ label: 'Rotulación comercial', href: publicRoutes.rotulacionComercial }, { label: 'Diseño gráfico', href: publicRoutes.disenoGrafico }],
  'lonas-carteleria': [{ label: 'Rotulación comercial', href: publicRoutes.rotulacionComercial }, { label: 'Diseño gráfico', href: publicRoutes.disenoGrafico }],
  'diseno-grafico': [{ label: 'Pegatinas', href: publicRoutes.productoPegatinas }, { label: 'Lonas y cartelería', href: publicRoutes.lonasCarteleria }],
}

function quoteWithSelection(service: string, selection: string | null) {
  const href = getQuoteHref(service)
  if (!selection) return href
  return `${href}&brief=${encodeURIComponent(selection)}`
}

export function ServiceEditorialPage({ service }: { service: EditorialServiceKey }) {
  const content = serviceEditorials[service]
  const [selected, setSelected] = useState<string | null>(null)
  const [conceptView, setConceptView] = useState<'base' | 'proposal'>('proposal')
  const quoteHref = useMemo(() => quoteWithSelection(content.service, selected), [content.service, selected])

  return (
    <PageShell className={`service-editorial-page service-editorial-page--${content.composition}`}>
      <header className="service-editorial-hero">
        <div className="service-editorial-hero__copy">
          <p className="service-editorial-hero__eyebrow">{content.eyebrow}</p>
          <h1>{content.title}</h1>
          <p className="service-editorial-hero__intro">{content.description}</p>
          <a className="cinema-button cinema-button--primary" href={quoteHref}>{content.cta} <span aria-hidden="true">↗</span></a>
          <div className="service-editorial-hero__terms">
            <p className="service-editorial-hero__note">Precio, alcance y plazo se confirman al revisar el proyecto.</p>
            <p className="service-editorial-hero__note">Diseño gráfico · {businessContact.graphicDesignRate}, previa aceptación.</p>
          </div>
        </div>

        {service === 'wrapping' || service === 'escaparates' ? <div className="service-concept">{service === 'wrapping' ? <WrappingComparison /> : <StorefrontComparison />}</div> : <figure
          className={`service-concept service-concept--${content.composition}`}
          data-view={conceptView}
          data-zone={content.composition === 'precision' ? selected ?? 'none' : undefined}
        >
          <div aria-hidden="true" className="service-concept__frame" data-has-photo={content.visualSrc ? 'true' : undefined}>
            {content.visualSrc ? <img alt="" className="service-concept__photo" decoding="async" key={conceptView === 'base' && content.baseVisualSrc ? content.baseVisualSrc : content.visualSrc} loading="lazy" src={conceptView === 'base' && content.baseVisualSrc ? content.baseVisualSrc : content.visualSrc}
              srcSet={service === 'ppf' ? ppfConceptSources : responsivePilot(conceptView === 'base' && content.baseVisualSrc ? content.baseVisualSrc : content.visualSrc)} sizes="(max-width: 800px) 100vw, 55vw" /> : null}
            <div className="service-concept__grid" />
            {content.composition === 'precision' ? <PpfCoverageOverlay selection={selected} /> : <div className="service-concept__object">
              <span /><span /><span />
            </div>}
          </div>
          <figcaption>
            <strong>{content.visualTitle}</strong>
            <span>{content.visualNote}</span>
          </figcaption>
          {content.composition === 'vehicle' || content.composition === 'glass' ? (
            <div aria-label="Vista conceptual" className="service-concept__switches">
              <button aria-pressed={conceptView === 'base'} onClick={() => setConceptView('base')} type="button">Soporte neutro</button>
              <button aria-pressed={conceptView === 'proposal'} onClick={() => setConceptView('proposal')} type="button">Idea conceptual</button>
            </div>
          ) : null}
        </figure>}
      </header>

      {service === 'rotulacion-comercial' && (localOriginalsReviewEnabled() ? <AutomotiveConceptGallery local /> : automotivePreviewEnabled() && <AutomotiveConceptGallery />)}
      <section aria-labelledby={`${service}-detail-title`} className="service-editorial-detail">
        <div className="service-editorial-detail__lead">
          <p className="home-services__eyebrow">El proyecto, en contexto</p>
          <h2 id={`${service}-detail-title`}>{content.detailTitle}</h2>
          <p>{content.detailCopy}</p>
        </div>

          <fieldset className="service-editorial-options">
            <legend>{content.decisionLabel}</legend>
            {content.decisions.map(({ label, detail }) => (
              <button aria-pressed={selected === label} className={selected === label ? 'is-selected' : ''} key={label} onClick={() => setSelected(selected === label ? null : label)} type="button">
                <span>{label}</span><span aria-hidden="true">{selected === label ? '✓' : '+'}</span>
                <small>{detail}</small>
              </button>
            ))}
            {content.composition === 'precision' ? <p>La selección expresa tu interés; la compatibilidad y las zonas exactas se confirman con el instalador.</p> : null}
          </fieldset>

        <ol className="service-editorial-steps">
          {content.nextSteps.map((step, index) => <li key={step}><span>0{index + 1}</span><p>{step}</p></li>)}
        </ol>
      </section>

      <section className="service-editorial-close">
        <div><p className="home-services__eyebrow">Siguiente paso</p><h2>Preparamos una propuesta con el alcance claro.</h2></div>
        <a className="cinema-button cinema-button--primary" href={quoteHref}>{content.cta} <span aria-hidden="true">↗</span></a>
      </section>
      <nav aria-label="Servicios relacionados" className="service-editorial-related">
        <p>Explorar también</p>
        {relatedServices[service].map((item) => <a href={item.href} key={item.href}>{item.label} <span aria-hidden="true">↗</span></a>)}
      </nav>
    </PageShell>
  )
}
