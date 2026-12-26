import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import PageShell from '../components/PageShell'
import { ArtworkUploadFlow, type ArtworkPreviewSummary, type ArtworkUploadFlowState } from '../features/artwork-upload'
import { useLiveToast } from '../features/live-feedback'
import { publicRoutes } from '../lib/navigation'
import { responsivePilot } from '../lib/responsivePilot'
import { addToCart } from '../lib/cart'
import { rememberDtiArtwork } from '../features/dtf/dtiCheckout'
import { consumeDtiRepeatConfiguration } from '../features/dtf/dtiRepeatConfiguration.mjs'
import { dtiArtworkCanEnterCart } from '../features/dtf/dtiArtworkGate.mjs'
import { useCartStore } from '../store/useCartStore'
import type { CartItem } from '../types/ecommerce'
import './DTFPage.css'
import {
  calculateDtiAdaptationRate,
  calculateDtiInnuroPrice,
  DTI_INNURO_ADAPTATION_HOURLY_RATE,
  DTI_INNURO_MINIMUM_METERS,
  DTI_INNURO_PRICE_PER_METER,
  DTI_INNURO_SHIPPING_PRICE,
  getDtiCutoffStatus,
  getDtiPreparationPlan,
} from '../config/pricing/dtiInnuroPricing.mjs'

const currency = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })

function scrollToSection(id: string) {
  const section = document.getElementById(id)
  if (!section) return

  section.focus({ preventScroll: true })
  section.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    block: 'start',
  })
}

function DTFPage() {
  const pageRef = useRef<HTMLElement | null>(null)
  const { error, success } = useLiveToast()
  const shippingMethod = useCartStore((state) => state.shippingMethod)
  const setShippingMethod = useCartStore((state) => state.setShippingMethod)
  const [repeatConfiguration] = useState(() => consumeDtiRepeatConfiguration())
  const [metersInput, setMetersInput] = useState(() => String(repeatConfiguration?.meters ?? 1))
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [adaptationRequested, setAdaptationRequested] = useState(false)
  const [adaptationBrief, setAdaptationBrief] = useState('')
  const [adaptationConsentAccepted, setAdaptationConsentAccepted] = useState(false)
  const [addedToCart, setAddedToCart] = useState(false)
  const repeatConfigurationRestored = Boolean(repeatConfiguration)
  const [artworkState, setArtworkState] = useState<{
    metadata: ArtworkUploadFlowState['metadata']
    summary: ArtworkPreviewSummary | null
    acceptance: ArtworkUploadFlowState['acceptance']
  }>({ metadata: null, summary: null, acceptance: null })

  const meters = Number(metersInput)
  const price = useMemo(() => calculateDtiInnuroPrice(meters), [meters])
  const preparation = getDtiPreparationPlan(meters)
  const cutoff = getDtiCutoffStatus()
  const isPickup = shippingMethod === 'pickup'
  const shippingPrice = isPickup ? 0 : DTI_INNURO_SHIPPING_PRICE
  const total = price.total + shippingPrice
  const adaptationRate = calculateDtiAdaptationRate(1)
  const artworkCanContinue = dtiArtworkCanEnterCart(selectedFile, artworkState.acceptance)
  const cutoffCopy = cutoff.startsNextWorkingDay
    ? 'Los pedidos recibidos ahora pasan al siguiente día laborable.'
    : 'Los pedidos antes de las 18:30 (Europe/Madrid) cuentan desde el mismo día laborable.'
  const dtiValidationContext = useMemo(() => ({
    configuration: { meters: String(meters), usableWidth: '55' },
    productName: 'DTI Innuro por metro',
  }), [meters])
  const dtiSummaryItems = useMemo(() => [
    { label: 'Producto', value: 'DTI Innuro' },
    { label: 'Metraje', value: price.valid ? `${meters} m` : 'Pendiente' },
    { label: 'Ancho útil', value: '55 cm' },
  ], [meters, price.valid])
  const handleArtworkFileChange = useCallback((file: File | null) => {
    setSelectedFile(file)
    setArtworkState({ metadata: null, summary: null, acceptance: null })
  }, [])
  const handleArtworkStateChange = useCallback((state: Pick<ArtworkUploadFlowState, 'metadata' | 'summary' | 'acceptance'>) => {
    setArtworkState({ metadata: state.metadata, summary: state.summary, acceptance: state.acceptance })
  }, [])
  const adjustMeters = (delta: number) => {
    setMetersInput((currentValue) => {
      const currentMeters = Number(currentValue)
      const nextMeters = Math.max(
        DTI_INNURO_MINIMUM_METERS,
        (Number.isFinite(currentMeters) ? currentMeters : DTI_INNURO_MINIMUM_METERS) + delta,
      )
      return String(Number(nextMeters.toFixed(1)))
    })
  }

  useEffect(() => {
    if (repeatConfiguration) {
      setShippingMethod(repeatConfiguration.shippingMethod)
    }
  }, [repeatConfiguration, setShippingMethod])

  useEffect(() => {
    const page = pageRef.current
    if (!page || typeof window === 'undefined') return

    const canAnimate = window.matchMedia(
      '(min-width: 921px) and (prefers-reduced-motion: no-preference)',
    ).matches
    if (!canAnimate) return

    let isMounted = true
    let revertAnimation: (() => void) | undefined
    void import('../features/motion/revealAnimations')
      .then(({ initStorefrontRevealAnimations }) => {
        if (!isMounted) return
        const context = initStorefrontRevealAnimations(page)
        revertAnimation = () => context.revert()
      })
      .catch(() => undefined)

    return () => {
      isMounted = false
      revertAnimation?.()
    }
  }, [])

  const handleAddToCart = () => {
    if (!price.valid) {
      error('Pedido mínimo de 1 m', 'Ajusta el metraje para continuar.')
      return
    }
    if (!selectedFile || !artworkState.acceptance || !artworkCanContinue) {
      error('Revisa el archivo', 'Sube el arte y acepta la referencia o solicita ayuda de diseño.')
      return
    }
    if (adaptationRequested && (adaptationBrief.trim().length < 10 || !adaptationConsentAccepted)) {
      error('Completa la solicitud de adaptación', 'Describe el ajuste (10 caracteres como mínimo) y acepta el uso de esta información para preparar el presupuesto.')
      return
    }

    const itemId = `dti-innuro-${Date.now()}`
    const manualReview = Boolean(artworkState.acceptance.manualReviewRequired)
    const adaptationLabel = `Adaptación profesional solicitada · ${DTI_INNURO_ADAPTATION_HOURLY_RATE} €/h + IVA · presupuesto pendiente de aprobación`
    const cartItem: CartItem = {
      id: itemId,
      lineQuantity: 1,
      productType: 'dtf',
      productName: 'DTI Innuro por metro',
      configuration: {
        meters,
        adaptationRequested,
        ...(adaptationRequested ? { adaptationBrief: adaptationBrief.trim(), adaptationConsentAccepted } : {}),
        notes: '',
        productHref: publicRoutes.dtf,
        extras: adaptationRequested ? [adaptationLabel] : [],
        summary: [
          'Producto: DTI Innuro',
          `Metraje: ${meters} m`,
          'Ancho útil: 55 cm',
          `Preparación: ${preparation.label}`,
          isPickup ? "Recogida con cita previa: Ridaos Print BCN, Carrer d'Aragó 423, 08013 Barcelona" : 'Envío peninsular: 5 € IVA incluido',
          ...(manualReview ? ['Archivo: requiere revisión manual antes de producción y pago'] : ['Archivo: comprobación inicial y referencia aceptada']),
          ...(adaptationRequested ? [adaptationLabel] : []),
        ],
      },
      pricing: {
        unitPrice: DTI_INNURO_PRICE_PER_METER,
        unitLabel: 'metro',
        subtotal: price.total,
        extras: 0,
        total: price.total,
        vatIncluded: true,
        quoteRequired: adaptationRequested,
      },
      artwork: {
        id: `upload-${Date.now()}`,
        itemId,
        fileName: selectedFile.name,
        fileType: selectedFile.type || 'application/octet-stream',
        fileSize: selectedFile.size,
        formatLabel: artworkState.metadata?.formatLabel ?? selectedFile.name.split('.').pop()?.toUpperCase() ?? 'ARCHIVO',
        status: 'pending_review',
        uploadedAt: new Date().toISOString(),
        acceptance: artworkState.acceptance,
        previewSummary: artworkState.summary ?? undefined,
      },
    }

    addToCart(cartItem)
    rememberDtiArtwork(itemId, selectedFile)
    setAddedToCart(true)
    success('Añadido al carrito', 'La solicitud queda guardada localmente para revisar; todavía no hay cobro.')
  }

  return (
    <PageShell className="premium-page dti-innuro-page" ref={pageRef}>
      {repeatConfigurationRestored ? <p className="inline-notice" role="status">Configuración anterior recuperada. Vuelve a subir el archivo para preparar el nuevo pedido; no hemos copiado el arte ni los datos personales.</p> : null}
      <section className="dti-hero" data-animate="hero">
        <div className="dti-hero__copy">
          <div className="dti-hero__eyebrow-row">
            <p className="dti-eyebrow"><span /> DTI INNURO</p>
            <span className="dti-search-term">Búsqueda: DTF por metro</span>
          </div>
          <h1 className="dti-brand-title" aria-label="RIDAOS PRINT"><span aria-hidden="true">RIDAOS</span><span aria-hidden="true">PRINT</span></h1>
          <p className="dti-hero__intro">DTI Innuro: transfer textil a 15 €/m IVA incluido.</p>
          <div className="dti-hero__price"><strong>15 €</strong><span>/ metro<br />IVA incluido</span></div>
          <div className="dti-hero__actions">
            <a className="dti-button dti-button--accent" href="#dti-configurator" onClick={(event) => { event.preventDefault(); scrollToSection('dti-configurator') }}>Configurar mi rollo <span aria-hidden="true">↘</span></a>
            <a className="dti-text-link" href="#dti-specifications" onClick={(event) => { event.preventDefault(); scrollToSection('dti-specifications') }}>Descubre Innuro</a>
          </div>
          <div className="dti-hero__meta"><span>01 / 04</span><span>IMPRESIÓN TRANSFER · BARCELONA</span></div>
        </div>
        <div className="dti-hero__visual" aria-label="Concepto visual provisional de DTI Innuro; no es una fotografía del producto real" role="img">
          <img alt="" className="dti-hero__photo" decoding="async" fetchPriority="high" src="/assets/editorial/pilot-concepts/dti-concept-r01.webp"
            srcSet={responsivePilot('/assets/editorial/pilot-concepts/dti-concept-r01.webp')} sizes="(max-width: 800px) 100vw, 55vw" width="1600" height="900" />
          <div aria-hidden="true" className="dti-hero__photo-shade" />
          <div className="dti-visual__glow" />
          <div className="dti-visual__frame"><span>INNURO / TRANSFER FILM</span><span>55 CM</span></div>
          <svg className="dti-roll-diagram" aria-hidden="true" viewBox="0 0 320 120">
            <defs>
              <linearGradient id="dti-film-gradient" x1="0%" x2="100%" y1="0%" y2="0%">
                <stop offset="0%" stopColor="#292a2d" />
                <stop offset="60%" stopColor="#1f1f23" />
                <stop offset="100%" stopColor="#0d0e11" />
              </linearGradient>
              <linearGradient id="dti-accent-gradient" x1="0%" x2="100%" y1="0%" y2="0%">
                <stop offset="0%" stopColor="#d2f835" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#00daf3" stopOpacity="0.7" />
              </linearGradient>
            </defs>
            <path d="M95 28h180l-20 64H75z" fill="url(#dti-film-gradient)" stroke="#454934" strokeWidth="1.2" />
            <path d="M108 42h148" stroke="url(#dti-accent-gradient)" strokeDasharray="4 3" strokeWidth="1.5" />
            <path d="M100 60h148" stroke="#e3e2e6" strokeOpacity=".2" />
            <path d="M92 78h148" stroke="#00daf3" strokeOpacity=".45" strokeWidth="1.2" />
            <ellipse cx="78" cy="60" fill="#1b1b1f" rx="22" ry="34" stroke="#8f937a" strokeWidth="1.4" />
            <ellipse cx="78" cy="60" fill="#121316" rx="14" ry="22" stroke="#454934" />
            <ellipse cx="78" cy="60" fill="#0d0e11" rx="6" ry="10" stroke="#d2f835" strokeWidth="1.4" />
            <path d="m286 28-20 64" stroke="#00daf3" strokeWidth="1.2" />
            <circle cx="286" cy="28" r="2" fill="#00daf3" />
            <circle cx="266" cy="92" r="2" fill="#00daf3" />
          </svg>
          <div className="dti-film-roll"><div className="dti-film-roll__core" /><div className="dti-film-roll__edge" /></div>
          <div className="dti-visual__stamp"><span>DTI</span><small>MADE FOR<br />YOUR NEXT MOVE</small></div>
          <div className="dti-visual__caption"><span>Concepto visual provisional · no representa un trabajo de Ridaos</span><strong>DTI INNURO</strong></div>
        </div>
      </section>

      <section className="dti-spec-strip" id="dti-specifications" tabIndex={-1} data-animate="reveal">
        <article><span>PRECIO</span><strong>15 €/m</strong><p>IVA incluido</p></article>
        <article><span>ANCHO ÚTIL</span><strong>55 cm</strong><p>Continuo</p></article>
        <article><span>MÍNIMO</span><strong>1 m</strong><p>Por pedido</p></article>
      </section>

      <section className="dti-lead-times" data-animate="reveal">
        <div><p className="dti-eyebrow"><span /> PREPARACIÓN EN TALLER</p><h2>Plazos claros.<br /><em>Sin sorpresas.</em></h2></div>
        <div className="dti-lead-times__rows">
          <p><span>01 — HASTA 5 M</span><strong>48 horas laborables</strong></p>
          <p><span>02 — MÁS DE 5 Y HASTA 10 M</span><strong>3 días laborables</strong></p>
          <p><span>03 — MÁS DE 10 M</span><strong>Plazo bajo consulta</strong></p>
          <small>Pedidos antes de las 18:30 Europe/Madrid cuentan desde ese día laborable; después, desde el siguiente. El transporte se añade al plazo de preparación.</small>
        </div>
      </section>

      <section className="dti-configurator" id="dti-configurator" tabIndex={-1} data-animate="reveal">
        <div className="dti-configurator__heading">
          <p className="dti-eyebrow"><span /> TU PEDIDO, A TU MEDIDA</p>
          <h2>Configura tu<br /><em>próxima producción.</em></h2>
          <p>Una decisión cada vez. El precio se actualiza al momento y el archivo se revisa antes de producir.</p>
        </div>

        <div className="dti-configurator__grid">
          <div className="dti-configurator__form">
            <article className="dti-glass-panel dti-step-panel dti-meter-step">
              <div className="dti-step-panel__title"><span>01</span><div><h3>¿Cuánto necesitas?</h3><p>DTI Innuro por metros lineales.</p></div></div>
              <div className="dti-meter-step__meta"><span>METROS LINEALES</span><span>15 €/m · IVA incl.</span></div>
              <div className="dti-meter-field">
                <button disabled={meters <= DTI_INNURO_MINIMUM_METERS} onClick={() => adjustMeters(-0.1)} type="button"><span aria-hidden="true">−</span><span className="sr-only">Disminuir metros</span></button>
                <label className="dti-visually-hidden" htmlFor="dti-meters">Metros lineales de DTI Innuro</label>
                <input id="dti-meters" inputMode="decimal" min={DTI_INNURO_MINIMUM_METERS} onChange={(event) => setMetersInput(event.target.value)} step="0.1" type="number" value={metersInput} />
                <span>m</span>
                <button onClick={() => adjustMeters(0.1)} type="button"><span aria-hidden="true">+</span><span className="sr-only">Aumentar metros</span></button>
              </div>
              {!price.valid ? <p className="dti-field-error" role="alert">El pedido mínimo es de 1 m.</p> : null}
              <p className="dti-field-hint">Ancho útil fijo: <strong>55 cm</strong> · 15 €/m IVA incluido</p>
              <div className="dti-meter-subtotal" aria-live="polite"><span>Subtotal (IVA incluido)</span><strong>{currency.format(price.total)}</strong></div>
            </article>

            <article className="dti-glass-panel dti-step-panel">
              <div className="dti-step-panel__title"><span>02</span><div><h3>¿Cómo recibes tu pedido?</h3><p>El transporte se suma al tiempo de preparación.</p></div></div>
              <div className="dti-choice-grid">
                <button aria-pressed={isPickup} className={`dti-choice${isPickup ? ' is-active' : ''}`} onClick={() => setShippingMethod('pickup')} type="button"><span>RECOGIDA BCN</span><strong>Gratis</strong><small>Con cita previa<br />Ridaos Print BCN<br />Carrer d'Aragó 423, 08013 Barcelona</small></button>
                <button aria-pressed={!isPickup} className={`dti-choice${!isPickup ? ' is-active' : ''}`} onClick={() => setShippingMethod('standard')} type="button"><span>ENVÍO PENINSULAR</span><strong>5 €</strong><small>IVA incluido<br />Plazo de transporte adicional</small></button>
              </div>
            </article>

            <article className="dti-glass-panel dti-step-panel dti-artwork-step" id="dti-artwork-step" tabIndex={-1}>
              <div className="dti-step-panel__title"><span>03</span><div><h3>Sube tu diseño</h3><p>Selecciona el arte final para preparar tu pedido.</p></div></div>
              <ArtworkUploadFlow
                acceptedFormats=".png,.pdf,.ai,.psd,.svg,.cdr"
                description="La comprobación del navegador es orientativa. AI, PSD, SVG y CDR requieren revisión manual antes de producir o cobrar."
                dtiPresentation
                file={selectedFile}
                onFileChange={handleArtworkFileChange}
                onStateChange={handleArtworkStateChange}
                ruleKey="dtf_meter"
                summaryItems={dtiSummaryItems}
                title="Sube tu diseño"
                validationContext={dtiValidationContext}
              />
            </article>

            <article className="dti-glass-panel dti-step-panel">
              <div className="dti-step-panel__title"><span>04</span><div><h3>¿Necesitas adaptación?</h3><p>Solicita apoyo profesional antes de preparar el archivo.</p></div></div>
              <label className="dti-adaptation-toggle">
                <input checked={adaptationRequested} onChange={(event) => setAdaptationRequested(event.target.checked)} type="checkbox" />
                <span><strong>Solicitar adaptación profesional</strong><small>35 €/hora + IVA ({currency.format(adaptationRate.total)}/h IVA incluido). El equipo preparará un presupuesto, que deberás aprobar antes de cualquier pago.</small></span>
              </label>
              {adaptationRequested ? <div className="dti-adaptation-request-info">
                <strong>Cuéntanos qué necesitas</strong>
                <label htmlFor="dti-adaptation-brief">Descripción del ajuste</label>
                <textarea id="dti-adaptation-brief" maxLength={2000} onChange={(event) => { setAdaptationBrief(event.target.value); setAdaptationConsentAccepted(false) }} placeholder="Por ejemplo: limpiar el fondo, separar elementos y preparar el arte para impresión…" value={adaptationBrief} />
                <small>{adaptationBrief.length}/2000 · El archivo principal que ya has subido será la referencia para el presupuesto.</small>
                <label className="dti-adaptation-consent"><input checked={adaptationConsentAccepted} onChange={(event) => setAdaptationConsentAccepted(event.target.checked)} type="checkbox" /><span>Autorizo a Ridaos Print a utilizar esta descripción y el archivo principal para valorar la adaptación solicitada. La producción y cualquier pago requieren un presupuesto previo aprobado.</span></label>
              </div> : null}
            </article>
          </div>

          <aside className="dti-order-card" aria-label="Resumen del pedido">
            <div className="dti-order-card__top"><span>RESUMEN / INNURO</span><span className="dti-live-dot">EN VIVO</span></div>
            <div className="dti-order-card__product"><div className="dti-mini-roll" aria-hidden="true" /><div><p>DTI INNURO</p><span>Transfer textil · 55 cm útil</span></div></div>
            <div className="dti-order-card__line"><span>{price.valid ? `${meters} m × ${currency.format(DTI_INNURO_PRICE_PER_METER)}` : 'Metraje pendiente'}</span><strong>{currency.format(price.total)}</strong></div>
            {adaptationRequested ? <p className="dti-order-card__pending">Adaptación profesional · presupuesto pendiente</p> : null}
            <div className="dti-order-card__line"><span>{isPickup ? 'Recogida en Barcelona' : 'Envío peninsular · IVA incluido'}</span><strong>{currency.format(shippingPrice)}</strong></div>
            <div className="dti-order-card__total"><span>TOTAL ESTIMADO · IVA INCLUIDO</span><strong>{currency.format(total)}</strong></div>
            <p className="dti-order-card__leadtime"><span>PREPARACIÓN Y DESPACHO</span><strong>{preparation.label}</strong><small>{cutoffCopy} El transporte añade su propio plazo.</small></p>
            {addedToCart ? (
              <a className="dti-button dti-button--accent dti-order-card__submit" href={publicRoutes.carrito}>Ver carrito <span aria-hidden="true">↗</span></a>
            ) : (
              <button className="dti-button dti-button--accent dti-order-card__submit" disabled={!price.valid || !selectedFile || !artworkCanContinue} onClick={handleAddToCart} type="button">Añadir al carrito <span aria-hidden="true">↗</span></button>
            )}
            <p className="dti-order-card__disclaimer">Solicitud de prueba local. No se envía un pedido real ni se realiza ningún cobro.</p>
          </aside>
        </div>
      </section>

      <section className="dti-final-note" data-animate="reveal">
        <p className="dti-eyebrow"><span /> CLARIDAD EN CADA PASO</p>
        <h2>DTF por metro.<br /><em>DTI para producir.</em></h2>
        <p>Si buscas DTF por metro, has llegado al producto correcto: DTI Innuro de Ridaos Print. La recogida disponible figura en las condiciones del pedido.</p>
        <a className="dti-text-link" href="#dti-configurator" onClick={(event) => { event.preventDefault(); scrollToSection('dti-configurator') }}>Volver al configurador ↑</a>
      </section>

      <div className="dti-mobile-cta" role="group" aria-label="Acceso rápido al configurador DTI">
        <div className="dti-mobile-cta__price" aria-live="polite">
          <span>TOTAL ESTIMADO</span>
          <strong>{price.valid ? currency.format(total) : 'Pendiente'}</strong>
          {adaptationRequested ? <small>Adaptación con presupuesto previo</small> : null}
        </div>
        <button className="dti-button dti-button--accent" onClick={() => scrollToSection('dti-artwork-step')} type="button">
          <span aria-hidden="true">↑</span> Subir diseño / pedir DTI
        </button>
      </div>
    </PageShell>
  )
}

export default DTFPage
