import { useMemo, useState } from 'react'
import PageShell from '../../components/PageShell'
import { businessContact } from '../../config/businessContact.mjs'
import { getQuoteHref } from '../../lib/navigation'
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
  selectionLabels?: string[]
  cta: string
  detailTitle: string
  detailCopy: string
  nextSteps: string[]
}

const serviceEditorials: Record<EditorialServiceKey, ServiceEditorial> = {
  wrapping: {
    key: 'wrapping', service: 'wrapping', composition: 'vehicle', eyebrow: 'Vehículo particular · propuesta a medida',
    title: 'Un acabado nuevo para tu vehículo.',
    description: 'Cuéntanos qué vehículo quieres transformar, qué acabado tienes en mente y qué resultado buscas. El alcance se concreta en una propuesta.',
    visualTitle: 'Cambio de acabado', visualNote: 'Concepto visual provisional; no representa un vehículo ni un trabajo realizado por Ridaos.', visualSrc: '/assets/editorial/wrapping/wrapping-vehicle-concept-r01.jpg',
    cta: 'Pedir propuesta de wrapping', detailTitle: 'Primero, el vehículo. Después, el acabado.',
    detailCopy: 'La propuesta parte del modelo, el estado del soporte y el acabado que quieres explorar. Los materiales, la instalación y la viabilidad se confirman al revisar el proyecto.',
    nextSteps: ['Modelo y año del vehículo', 'Acabado o referencia visual', 'Zona y alcance que quieres consultar'],
  },
  ppf: {
    key: 'ppf', service: 'ppf', composition: 'precision', eyebrow: 'PPF · alcance por valorar',
    title: 'Protección PPF, definida para tu proyecto.',
    description: 'Indica qué zonas quieres consultar o pide orientación si todavía no lo tienes claro. La compatibilidad y el alcance exactos se revisan con el instalador.',
    visualTitle: 'Mapa conceptual de consulta', visualNote: 'Las zonas son referencias para la conversación; no constituyen una especificación técnica ni una promesa de cobertura. Fotografía conceptual provisional; no es un trabajo de Ridaos.', visualSrc: '/assets/editorial/ppf/ppf-panel-concept-r01.jpg',
    selectionLabels: ['Zona frontal', 'Zona lateral', 'Quiero orientación'],
    cta: 'Consultar PPF', detailTitle: 'Una consulta técnica antes de cerrar el alcance.',
    detailCopy: 'El vehículo, la superficie y las zonas de interés se revisan antes de proponer una solución. No se asignan materiales, prestaciones ni garantías desde esta página.',
    nextSteps: ['Modelo y año del vehículo', 'Zonas de interés', 'Fotos de referencia, si te resulta útil'],
  },
  'rotulacion-comercial': {
    key: 'rotulacion-comercial', service: 'rotulacion-comercial', composition: 'architecture', eyebrow: 'Rotulación comercial · negocios',
    title: 'Tu espacio también habla de tu marca.',
    description: 'Prepara una propuesta para rotulación de negocio, con el soporte y el alcance por concretar tras conocer el espacio.',
    visualTitle: 'Espacio comercial', visualNote: 'Concepto visual provisional; no representa un comercio ni una instalación real de Ridaos.', visualSrc: '/assets/editorial/commercial-signage/storefront-lighting-concept-r01.jpg',
    selectionLabels: ['Fachada', 'Superficie interior', 'Otro soporte'],
    cta: 'Consultar rotulación comercial', detailTitle: 'La propuesta empieza por entender el lugar.',
    detailCopy: 'Comparte el tipo de espacio, las medidas que conozcas y el objetivo de comunicación. La solución, los materiales y cualquier instalación se valoran para cada proyecto.',
    nextSteps: ['Tipo de negocio y soporte', 'Medidas aproximadas', 'Ubicación y referencias del espacio'],
  },
  escaparates: {
    key: 'escaparates', service: 'escaparates', composition: 'glass', eyebrow: 'Escaparates · comunicación en cristal',
    title: 'Haz sitio a una nueva idea en tu escaparate.',
    description: 'Cuéntanos qué quieres comunicar, qué superficie tienes y si ya cuentas con diseño o necesitas prepararlo.',
    visualTitle: 'Estudio de escaparate', visualNote: 'Ilustración conceptual provisional de vinilo sobre cristal; no representa un comercio ni un trabajo terminado.', visualSrc: '/assets/editorial/storefronts/storefront-glass-concept-r01.svg',
    baseVisualSrc: '/assets/editorial/storefronts/storefront-glass-neutral-r01.svg',
    selectionLabels: ['Comunicar una campaña', 'Revisar el diseño', 'Explorar una propuesta'],
    cta: 'Plantear mi escaparate', detailTitle: 'Una propuesta pensada para el espacio real.',
    detailCopy: 'La lectura del cristal, las medidas y el mensaje determinan el planteamiento. Los materiales, la colocación y el alcance se confirman después de revisar la referencia.',
    nextSteps: ['Foto o descripción del cristal', 'Ancho y alto aproximados', 'Mensaje, marca o fecha de campaña'],
  },
  'lonas-carteleria': {
    key: 'lonas-carteleria', service: 'carteleria', composition: 'large-format', eyebrow: 'Lonas y cartelería · gran formato',
    title: 'Un mensaje claro, en el formato que necesita.',
    description: 'Lonas y cartelería se preparan como propuesta según medidas, uso y acabado. Comparte lo que ya tengas definido.',
    visualTitle: 'Composición de gran formato', visualNote: 'Ilustración conceptual de una lona; no muestra una pieza producida ni instalada por Ridaos.', visualSrc: '/assets/editorial/large-format/large-format-banner-concept-r01.svg',
    selectionLabels: ['Lona', 'Cartelería', 'Necesito asesoramiento'],
    cta: 'Pedir propuesta de gran formato', detailTitle: 'Medida, soporte y contexto.',
    detailCopy: 'La propuesta se ajusta a las dimensiones, el uso previsto y la confección necesaria. El precio y los plazos se confirman después de revisar esos datos.',
    nextSteps: ['Ancho y alto aproximados', 'Interior o exterior', 'Confección o acabado, si ya lo conoces'],
  },
  'diseno-grafico': {
    key: 'diseno-grafico', service: 'diseno-grafico', composition: 'studio', eyebrow: 'Diseño gráfico · briefing creativo',
    title: 'Demos forma a la idea antes de producirla.',
    description: 'Comparte tu objetivo, el material que ya existe y dónde se aplicará. El alcance de diseño se define contigo en una propuesta.',
    visualTitle: 'Mesa de trabajo conceptual', visualNote: 'Ilustración conceptual de una composición gráfica; no es un portfolio de proyectos de clientes.', visualSrc: '/assets/editorial/graphic-design/graphic-design-studio-concept-r01.svg',
    cta: 'Consultar diseño gráfico', detailTitle: 'Una dirección clara para el siguiente paso.',
    detailCopy: 'La primera conversación ordena objetivo, formatos, piezas y material de partida. No mostramos casos de clientes hasta contar con trabajos y permisos autorizados.',
    nextSteps: ['Objetivo y público', 'Formatos o piezas que necesitas', 'Logo, boceto o referencias disponibles'],
  },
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
          <p className="service-editorial-hero__note">Propuesta sujeta a revisión del proyecto. Sin precios ni disponibilidad estimados en esta página.</p>
          <p className="service-editorial-hero__note">Diseño gráfico disponible para este y los demás servicios: {businessContact.graphicDesignRate}, previa aceptación.</p>
        </div>

        <figure
          className={`service-concept service-concept--${content.composition}`}
          data-view={conceptView}
          data-zone={content.composition === 'precision' ? selected ?? 'none' : undefined}
        >
          <div aria-hidden="true" className="service-concept__frame" data-has-photo={content.visualSrc ? 'true' : undefined}>
            {content.visualSrc ? <img alt="" className="service-concept__photo" decoding="async" key={conceptView === 'base' && content.baseVisualSrc ? content.baseVisualSrc : content.visualSrc} loading="lazy" src={conceptView === 'base' && content.baseVisualSrc ? content.baseVisualSrc : content.visualSrc} /> : null}
            <div className="service-concept__grid" />
            <div className="service-concept__object">
              {content.composition === 'precision' ? (
                <>
                  <span className="service-concept__zone service-concept__zone--front" />
                  <span className="service-concept__zone service-concept__zone--lateral" />
                </>
              ) : <><span /><span /><span /></>}
            </div>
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
        </figure>
      </header>

      <section aria-labelledby={`${service}-detail-title`} className="service-editorial-detail">
        <div className="service-editorial-detail__lead">
          <p className="home-services__eyebrow">El proyecto, en contexto</p>
          <h2 id={`${service}-detail-title`}>{content.detailTitle}</h2>
          <p>{content.detailCopy}</p>
        </div>

        {content.selectionLabels ? (
          <fieldset className="service-editorial-options">
            <legend>{content.composition === 'precision' ? '¿Qué zona quieres consultar?' : content.composition === 'large-format' ? '¿Qué formato tienes en mente?' : content.composition === 'architecture' ? '¿Qué espacio quieres revisar?' : '¿Qué necesitas resolver?'}</legend>
            {content.selectionLabels.map((label) => (
              <button aria-pressed={selected === label} className={selected === label ? 'is-selected' : ''} key={label} onClick={() => setSelected(selected === label ? null : label)} type="button">
                <span>{label}</span><span aria-hidden="true">↗</span>
              </button>
            ))}
            {content.composition === 'precision' ? <p>La selección expresa tu interés; la compatibilidad y las zonas exactas se confirman con el instalador.</p> : null}
          </fieldset>
        ) : null}

        <ol className="service-editorial-steps">
          {content.nextSteps.map((step, index) => <li key={step}><span>0{index + 1}</span><p>{step}</p></li>)}
        </ol>
      </section>

      <section className="service-editorial-close">
        <div><p className="home-services__eyebrow">Siguiente paso</p><h2>Preparamos una propuesta con el alcance claro.</h2></div>
        <a className="cinema-button cinema-button--primary" href={quoteHref}>{content.cta} <span aria-hidden="true">↗</span></a>
      </section>
    </PageShell>
  )
}
