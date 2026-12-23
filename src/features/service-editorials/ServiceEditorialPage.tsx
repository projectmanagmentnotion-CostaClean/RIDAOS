import { useMemo, useState } from 'react'
import PageShell from '../../components/PageShell'
import { businessContact } from '../../config/businessContact.mjs'
import { addQuoteDraftToCart } from '../../lib/cart'
import { getQuoteDraftHref, publicRoutes } from '../../lib/navigation'
import { responsivePilot } from '../../lib/responsivePilot'
import { ppfConceptSources } from '../../lib/responsivePpf'
import { StorefrontComparison, WrappingComparison } from './WrappingComparison'
import { PpfCoverageOverlay } from './PpfCoverageOverlay'
import './serviceEditorial.css'
import { useCmsPreviewDocument } from '../cms-preview'
import { createEditorialQuoteDraft } from '../quotes/editorialQuoteDraft.mjs'
import { serviceEditorials, type EditorialServiceKey } from '../../content/serviceEditorials'

const relatedServices: Record<EditorialServiceKey, { label: string; href: string }[]> = {
  wrapping: [{ label: 'Protección PPF', href: publicRoutes.ppf }, { label: 'Rotulación de furgonetas', href: publicRoutes.productoRotulacion }],
  ppf: [{ label: 'Wrapping de vehículos', href: publicRoutes.wrapping }, { label: 'Rotulación de furgonetas', href: publicRoutes.productoRotulacion }],
  'rotulacion-comercial': [{ label: 'Escaparates', href: publicRoutes.escaparates }, { label: 'Rótulos luminosos', href: publicRoutes.neones }],
  escaparates: [{ label: 'Rotulación comercial', href: publicRoutes.rotulacionComercial }, { label: 'Diseño gráfico', href: publicRoutes.disenoGrafico }],
  'lonas-carteleria': [{ label: 'Rotulación comercial', href: publicRoutes.rotulacionComercial }, { label: 'Diseño gráfico', href: publicRoutes.disenoGrafico }],
  'diseno-grafico': [{ label: 'Pegatinas', href: publicRoutes.productoPegatinas }, { label: 'Lonas y cartelería', href: publicRoutes.lonasCarteleria }],
}

export function ServiceEditorialPage({ service }: { service: EditorialServiceKey }) {
  const previewDocument = useCmsPreviewDocument('src/content/serviceEditorials.ts', { serviceEditorials })
  const content = previewDocument.serviceEditorials[service] ?? serviceEditorials[service]
  const [selected, setSelected] = useState<string | null>(null)
  const [conceptView, setConceptView] = useState<'base' | 'proposal'>('proposal')
  const serviceRoute = {
    wrapping: publicRoutes.wrapping,
    ppf: publicRoutes.ppf,
    'rotulacion-comercial': publicRoutes.rotulacionComercial,
    escaparates: publicRoutes.escaparates,
    'lonas-carteleria': publicRoutes.lonasCarteleria,
    'diseno-grafico': publicRoutes.disenoGrafico,
  }[service]
  const quoteDraft = useMemo(() => createEditorialQuoteDraft({
    service: content.service,
    productName: content.title,
    productHref: serviceRoute,
    decisionLabel: content.decisionLabel,
    selection: selected,
    choices: content.decisions.map((decision) => decision.label),
  }), [content.service, content.title, content.decisionLabel, content.decisions, selected, serviceRoute])
  const quoteHref = quoteDraft ? getQuoteDraftHref(quoteDraft.serviceKey, quoteDraft.id) : publicRoutes.presupuesto
  const prepareQuote = () => {
    if (quoteDraft) addQuoteDraftToCart(quoteDraft)
  }

  return (
    <PageShell className={`service-editorial-page service-editorial-page--${content.composition}`}>
      <header className="service-editorial-hero">
        <div className="service-editorial-hero__copy">
          <p className="service-editorial-hero__eyebrow">{content.eyebrow}</p>
          <h1>{content.title}</h1>
          <p className="service-editorial-hero__intro">{content.description}</p>
          <a className="cinema-button cinema-button--primary" href={quoteHref} onClick={prepareQuote}>{content.cta} <span aria-hidden="true">↗</span></a>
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
        <a className="cinema-button cinema-button--primary" href={quoteHref} onClick={prepareQuote}>{content.cta} <span aria-hidden="true">↗</span></a>
      </section>
      <nav aria-label="Servicios relacionados" className="service-editorial-related">
        <p>Explorar también</p>
        {relatedServices[service].map((item) => <a href={item.href} key={item.href}>{item.label} <span aria-hidden="true">↗</span></a>)}
      </nav>
    </PageShell>
  )
}
