import { useEffect, useMemo, useRef, useState } from 'react'
import CommercialNotice from '../components/CommercialNotice'
import { pricingContent } from '../content'
import { checkoutSteps, paymentMocks } from '../features/cart/data/checkoutMock'
import { CheckoutStepRail } from '../features/cart/components/CheckoutStepRail'
import CheckoutBillingFields, { type CheckoutAddressDraft, type CheckoutBillingDraft } from '../features/cart/components/CheckoutBillingFields'
import CheckoutShippingAddressFields from '../features/cart/components/CheckoutShippingAddressFields'
import { useCartSummary } from '../features/cart/hooks/useCartSummary'
import type { CartSummary } from '../features/cart/types/cart.types'
import { useLiveToast } from '../features/live-feedback'
import { initStorefrontRevealAnimations } from '../features/motion/revealAnimations'
import { multiplyOrderItemPricing } from '../features/cart/utils/cartPricing'
import { OrderLifecycleTimeline } from '../features/orders/components/OrderLifecycleTimeline'
import { formatArtworkAcceptanceStatus } from '../features/artwork-upload/utils/formatArtworkAcceptance'
import { getContinueShoppingHref, publicRoutes } from '../lib/navigation'
import { getOrderItemSummary } from '../lib/products'
import { getCartLinePreparationNotice } from '../features/cart/utils/cartLinePreparationNotice.mjs'
import { upsertCustomerProfile } from '../services/customerService'
import { submitOrder } from '../services/orderService'
import { useCartStore } from '../store/useCartStore'
import { useUIStore } from '../store/useUIStore'
import type { CartItem, CustomerData, SimulatedOrder } from '../types/ecommerce'
import { callDtiFunction, dtiBackendConfigured, dtiIdempotencyKey, dtiOrderKey, dtiRecoveryKey, dtiStripeTestConfigured, finishDtiOrderAttempt, forgetDtiArtwork, getDtiArtwork, hasOnlyOneDtiLine, isDtiCart, rememberDtiArtwork } from '../features/dtf/dtiCheckout'
import { DtiStripePayment } from '../features/dtf/DtiStripePayment'
import { dtiOrderCanRetryArtwork } from '../features/dtf/dtiArtworkGate.mjs'
import { getDtiCheckoutOrderStatusLabel, getDtiCheckoutTotalCents } from '../features/dtf/dtiOrderPresentation.mjs'
import { restoreDtiGuestOrderAccess } from '../features/dtf/dtiGuestOrderAccess.mjs'
import { DtiAdaptationQuoteCard } from '../features/dtf/components/DtiAdaptationQuoteCard'
import type { DtiAdaptationQuote } from '../features/dtf/useDtiGuestOrder'
import { usePublicationPolicy } from '../config/publicationContext'
import { isPublicationRouteAllowed } from '../config/publicationPolicy.mjs'
import { getCheckoutBillingDetails, getDtiArtworkAcceptanceError, getUnresolvedCheckoutShippingError, isValidDtiDeliveryAddress, validateCheckoutBillingDetails, validateCheckoutContact, validateCheckoutShippingAddress } from '../features/cart/utils/checkoutValidation.mjs'
import { getDtiCutoffStatus, getDtiPreparationPlan } from '../config/pricing/dtiInnuroPricing.mjs'
import { getOptionalCommerceCartPricingClient } from '../features/cart/utils/commerceCartPricingRuntime'
import { verifyCommerceCartPricingBeforeLocalOrder } from '../features/cart/utils/commerceCartPricingPreflight.mjs'
import { getCommerceArtwork } from '../features/cart/utils/commerceArtworkFiles.mjs'
import { catalogEntries } from '../catalog/registry/catalogRegistry'
import { createCartSubmissionSnapshot, isCartSubmissionSnapshotCurrent } from '../features/cart/utils/cartSubmissionSnapshot.mjs'
import { DTI_MARKETING_NOTICE_TEXT, isDtiMarketingConsentCaptureEnabled } from '../features/dtf/dtiMarketingConsent.mjs'
import './DtiCartCheckout.css'

type CheckoutStep = (typeof checkoutSteps)[number]['id']
type PaymentMockId = (typeof paymentMocks)[number]['id']
type CheckoutErrorKey = keyof CustomerData | 'cart' | 'artwork' | 'billing' | 'shipping'
type DtiAddress = { line1: string; city: string; province: string; postalCode: string }
type DtiOrderAccess = { orderId: string; token: string; itemId: string }
type DtiRemoteOrderResponse = { order: Record<string, unknown>; latestArtwork: Record<string, unknown> | null; adaptationQuote: DtiAdaptationQuote | null }

const formatCurrency = (value: number) =>
  new Intl.NumberFormat(pricingContent.locale, {
    style: 'currency',
    currency: pricingContent.currency,
  }).format(value)

function needsArtworkApproval(item: CartItem) {
  const acceptance = item.artwork.acceptance
  return Boolean(acceptance?.acceptanceRequired && !acceptance.clientAccepted && !acceptance.designerHelpRequested)
}

/**
 * Editable Zone: CHECKOUT_MOCK_FLOW
 * Content: src/content/pricingContent.ts
 * Visual component: src/pages/Checkout.tsx
 */
function Checkout() {
  const publicationPolicy = usePublicationPolicy()
  const continueShoppingHref = publicationPolicy.dtiOnlyMode ? publicRoutes.dtf : getContinueShoppingHref()
  const pageRef = useRef<HTMLElement | null>(null)
  const cartItems = useCartStore((state) => state.items)
  const dtiOnly = isDtiCart(cartItems)
  const cartShippingMethod = useCartStore((state) => state.shippingMethod)
  const clearCart = useCartStore((state) => state.clearCart)
  const summary = useCartSummary({ couponsEnabled: !dtiOnly })
  const [selectedPayment, setSelectedPayment] = useState<PaymentMockId>(paymentMocks[0].id)
  const [submittedSummary, setSubmittedSummary] = useState<CartSummary | null>(null)
  const [customer, setCustomer] = useState<CustomerData>({
    name: '',
    email: '',
    phone: '',
  })
  const [billingDetails, setBillingDetails] = useState<CheckoutBillingDraft>({
    type: 'personal', personName: '', companyName: '', taxId: '', line1: '', city: '', province: '', postalCode: '', country: 'España',
  })
  const [shippingAddress, setShippingAddress] = useState<CheckoutAddressDraft>({
    line1: '', city: '', province: '', postalCode: '', country: 'España',
  })
  const [billingAddressSameAsShipping, setBillingAddressSameAsShipping] = useState(true)
  const [errors, setErrors] = useState<Partial<Record<CheckoutErrorKey, string>>>({})
  const [confirmation, setConfirmation] = useState<SimulatedOrder | null>(null)
  const loading = useUIStore((state) => state.loadingScopes.checkout ?? false)
  const uiError = useUIStore((state) => state.errorScopes.checkout)
  const setLoading = useUIStore((state) => state.setLoading)
  const setError = useUIStore((state) => state.setError)
  const clearError = useUIStore((state) => state.clearError)
  const { dismiss, error, info, progress, showSuccessModal, success } = useLiveToast()
  const pendingArtworkItems = useMemo(() => cartItems.filter((item) => needsArtworkApproval(item)), [cartItems])
  const unpublishedCartItems = useMemo(
    () => publicationPolicy.isPublicLaunch
      ? cartItems.filter((item) => {
          const productRoute = item.configuration.productHref
          if (productRoute) return !isPublicationRouteAllowed(productRoute, publicationPolicy)
          return item.productType !== 'dtf'
        })
      : [],
    [cartItems, publicationPolicy],
  )
  const dtiMeters = dtiOnly && cartItems.length === 1 ? Number(cartItems[0].configuration.meters) : 0
  const dtiPreparation = dtiMeters > 0 ? getDtiPreparationPlan(dtiMeters) : null
  const dtiCutoff = getDtiCutoffStatus()
  const dtiCutoffCopy = dtiCutoff.startsNextWorkingDay
    ? 'Los pedidos recibidos ahora pasan al siguiente día laborable.'
    : 'Los pedidos antes de las 18:30 (Europe/Madrid) cuentan desde el mismo día laborable.'
  const dtiCheckoutNoticeItems = [
    'DTI Innuro: 15 €/m IVA incluido; envío peninsular: 5 € IVA incluido.',
    'PNG y PDF: impresión directa solo después de la validación técnica del servidor. AI, PSD, SVG y CDR: revisión profesional obligatoria antes de aprobar producción.',
    'El pago TEST se habilita después de validar técnicamente el archivo; el pedido de QA no activa producción.',
    'Si solicitas adaptación, el presupuesto de 35 €/hora + IVA debe aprobarse antes del pago.',
    `Preparación: ${dtiPreparation?.label ?? 'bajo consulta'}. ${dtiCutoffCopy} El transporte se suma al tiempo de preparación.`,
  ]
  const [dtiAddress, setDtiAddress] = useState<DtiAddress>({ line1: '', city: '', province: '', postalCode: '' })
  const [dtiStatus, setDtiStatus] = useState('')
  const [dtiClientAccepted, setDtiClientAccepted] = useState(false)
  const [dtiMarketingConsent, setDtiMarketingConsent] = useState(false)
  const [dtiOrderAccess, setDtiOrderAccess] = useState<DtiOrderAccess | null>(() =>
    restoreDtiGuestOrderAccess(sessionStorage.getItem('dti-current-order'), cartItems[0]?.id),
  )
  const [step, setStep] = useState<CheckoutStep>(() => dtiOrderAccess ? 'payment' : 'review')
  const [dtiRetryFile, setDtiRetryFile] = useState<File | null>(() => {
    if (!dtiOrderAccess) return null
    return getDtiArtwork(dtiOrderAccess.itemId) ?? null
  })
  const [dtiRemoteOrder, setDtiRemoteOrder] = useState<DtiRemoteOrderResponse | null>(null)
  const dtiValidatedServerTotalCents = dtiRemoteOrder?.order
    ? getDtiCheckoutTotalCents(Number(dtiRemoteOrder.order.totalCents), Number(dtiRemoteOrder.order.productTotalCents), Number(dtiRemoteOrder.order.shippingTotalCents), dtiRemoteOrder.adaptationQuote)
    : null

  const canAdvance = useMemo(() => cartItems.length > 0 && unpublishedCartItems.length === 0, [cartItems.length, unpublishedCartItems.length])

  useEffect(() => {
    const root = pageRef.current

    if (!root) {
      return
    }

    const context = initStorefrontRevealAnimations(root)
    return () => context.revert()
  }, [])

  const handleFieldChange =
    (field: keyof CustomerData) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setCustomer((current) => ({ ...current, [field]: event.target.value }))
      setErrors((current) => ({ ...current, [field]: undefined }))
      clearError('checkout')
    }

  const validateCustomer = () => {
    const nextErrors: Partial<Record<CheckoutErrorKey, string>> = validateCheckoutContact(customer)

    if (cartItems.length === 0) {
      nextErrors.cart = 'Necesitas al menos un articulo en el carrito para continuar.'
    }

    if (unpublishedCartItems.length > 0) {
      nextErrors.cart = 'Hay productos que no están publicados en esta tienda. Elimina esas líneas del carrito para continuar.'
    }

    const shippingError = getUnresolvedCheckoutShippingError(summary.shipping)
    if (shippingError) nextErrors.cart = shippingError

    if (!dtiOnly) {
      const reuseShippingAddress = billingAddressSameAsShipping && summary.shipping.id !== 'pickup'
      const billingToValidate = getCheckoutBillingDetails(billingDetails, shippingAddress, reuseShippingAddress)
      Object.assign(nextErrors, validateCheckoutBillingDetails(billingToValidate))
      if (summary.shipping.id !== 'pickup') Object.assign(nextErrors, validateCheckoutShippingAddress(shippingAddress))
    }

    if (!dtiOnly && pendingArtworkItems.length > 0) {
      nextErrors.artwork =
        'Antes de confirmar, revisa y acepta el archivo final o solicita ayuda de diseno en cada linea pendiente.'
    }

    if (!dtiOnly) {
      const requiredUploadIds = new Set(catalogEntries.filter((entry) => entry.upload?.required).map((entry) => entry.id))
      if (cartItems.some((item) => requiredUploadIds.has(item.catalogEntryId ?? '') && !getCommerceArtwork(item.id))) {
        nextErrors.artwork = 'Vuelve a adjuntar el archivo requerido de cada línea. Los archivos no se guardan al recargar la página.'
      }
    }

    if (dtiOnly && !hasOnlyOneDtiLine(cartItems)) nextErrors.cart = 'Para usar el checkout DTI de pruebas, tramita una sola línea DTI por pedido y separa otros productos.'
    if (dtiOnly && !dtiBackendConfigured()) nextErrors.cart = 'Checkout DTI desactivado: falta conectar un proyecto Supabase QA aislado.'
    if (dtiOnly && (cartItems[0]?.configuration.adaptationRequested || cartItems[0]?.pricing.quoteRequired)
      && (String(cartItems[0]?.configuration.adaptationBrief ?? '').trim().length < 10 || cartItems[0]?.configuration.adaptationConsentAccepted !== true)) {
      nextErrors.cart = 'Vuelve al configurador DTI para completar la descripción y el consentimiento de la solicitud de adaptación.'
    }
    if (dtiOnly && cartShippingMethod !== 'pickup') {
      if (!isValidDtiDeliveryAddress(dtiAddress)) nextErrors.cart = 'Completa dirección, municipio, provincia y código postal peninsular.'
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateCustomer()) {
      setConfirmation(null)
      error('Revisa tus datos', 'Necesitamos un nombre, email, telefono y al menos un producto en la solicitud.')
      return
    }

    if (dtiOnly && !dtiClientAccepted) {
      const acceptanceError = getDtiArtworkAcceptanceError(false)
      setErrors((current) => ({ ...current, artwork: acceptanceError }))
      setConfirmation(null)
      error('Revisa el archivo', acceptanceError)
      return
    }

    setLoading('checkout', true)
    clearError('checkout')
    const progressToastId = progress('Solicitud en preparacion', 'Estamos registrando tu solicitud y los datos de entrega.')
    const cartSnapshot = createCartSubmissionSnapshot(useCartStore.getState())
    const ensureCartUnchanged = () => {
      if (!isCartSubmissionSnapshotCurrent(cartSnapshot, useCartStore.getState())) {
        throw new Error('El carrito cambió mientras se preparaba la solicitud. No se creó el pedido; revisa el resumen y vuelve a confirmar.')
      }
    }

    try {
      if (dtiOnly) {
        const item = cartItems[0]
        const file = getDtiArtwork(item.id)
        if (!file) throw new Error('El archivo ya no está disponible en esta sesión. Vuelve al configurador y añádelo de nuevo.')
        const order = await callDtiFunction<{ orderId: string; guestAccessToken: string; totalCents: number; status: string }>('dti-orders', {
          customerName: customer.name, email: customer.email, phone: customer.phone,
          meters: Number(item.configuration.meters), shippingMethod: cartShippingMethod === 'pickup' ? 'pickup' : 'standard',
          adaptationRequested: Boolean(item.configuration.adaptationRequested || item.pricing.quoteRequired),
          adaptationBrief: item.configuration.adaptationBrief ?? null,
          adaptationConsent: item.configuration.adaptationConsentAccepted === true,
          shippingAddress: cartShippingMethod === 'pickup' ? null : { line1: dtiAddress.line1, city: dtiAddress.city, province: dtiAddress.province, postalCode: dtiAddress.postalCode, countryCode: 'ES' },
        }, { idempotencyKey: dtiOrderKey(), recoveryKey: dtiRecoveryKey() })
        const token = order.guestAccessToken
        const access = { orderId: order.orderId, token, itemId: item.id }
        sessionStorage.setItem('dti-current-order', JSON.stringify(access))
        setDtiOrderAccess(access)
        let marketingStatus = ''
        if (dtiMarketingConsent && isDtiMarketingConsentCaptureEnabled()) {
          try {
            await callDtiFunction('dti-marketing', { action: 'subscribe', orderId: order.orderId, consent: true }, { orderToken: token })
            marketingStatus = ' Preferencia comercial guardada; no se enviará ningún correo comercial en esta fase.'
            setDtiStatus('Tu preferencia comercial se ha guardado; no se enviará ningún correo comercial en esta fase.')
          } catch {
            marketingStatus = ' No se pudo guardar la preferencia comercial; el pedido continúa y no se ha enviado ninguna comunicación comercial.'
            setDtiStatus(marketingStatus.trim())
          }
        }
        const upload = await callDtiFunction<{ versionId: string; validation: string; reviewRequired: boolean }>('dti-artwork', {}, { file, orderId: order.orderId, orderToken: token, idempotencyKey: dtiIdempotencyKey(order.orderId) })
        if (dtiClientAccepted && ['passed', 'manual_review'].includes(upload.validation)) {
          await callDtiFunction('dti-accept-artwork', { orderId: order.orderId, versionId: upload.versionId }, { orderToken: token })
        }
        forgetDtiArtwork(item.id)
        finishDtiOrderAttempt()
        setDtiStatus((upload.reviewRequired || upload.validation === 'manual_review'
          ? `Pedido ${order.orderId} recibido. El archivo requiere revisión profesional. La aceptación del cliente queda registrada por separado y no equivale a aprobación técnica.`
          : `Pedido ${order.orderId} y archivo recibidos. ${dtiClientAccepted ? 'Aceptación del cliente registrada por separado. ' : 'Aún falta la aceptación del cliente. '}${item.configuration.adaptationRequested || item.pricing.quoteRequired ? 'El pago espera un presupuesto profesional y su aprobación.' : 'No se ha realizado ningún cobro.'}`) + marketingStatus)
        const remote = await callDtiFunction<DtiRemoteOrderResponse>('dti-orders', { orderId: order.orderId }, { method: 'GET', orderToken: token })
        setDtiRemoteOrder(remote)
        setErrors({})
        return
      }
      const commercePricingCheck = await verifyCommerceCartPricingBeforeLocalOrder({
        client: getOptionalCommerceCartPricingClient(),
        items: cartItems,
        shippingMethod: summary.shipping.id,
        expectedTotalCents: Math.round(summary.total * 100),
        couponApplied: Boolean(summary.coupon),
      })
      ensureCartUnchanged()
      const savedCustomer = await upsertCustomerProfile(customer)
      ensureCartUnchanged()
      const normalizedItems = cartItems.map(multiplyOrderItemPricing)
      setSubmittedSummary(summary)
      const order = await submitOrder({
        customer,
        customerId: savedCustomer.id,
        items: normalizedItems,
        total: summary.total,
      })

      setConfirmation(order)
      const cartChangedDuringSave = !isCartSubmissionSnapshotCurrent(cartSnapshot, useCartStore.getState())
      if (!cartChangedDuringSave) clearCart()
      setErrors({})
      setCustomer({
        name: '',
        email: '',
        phone: '',
      })
      setStep('success')
      showSuccessModal({
        title: 'Prueba local guardada',
        description: `La referencia ${order.id} se ha guardado en el entorno local. ${commercePricingCheck.status === 'verified' ? 'El precio se contrastó con el servidor. ' : ''}${cartChangedDuringSave ? 'El carrito cambió durante el guardado y se conserva para que lo revises. ' : ''}No se envió ni se realizó ningún cobro.`,
        ctaLabel: 'Continuar',
      })
      if (cartChangedDuringSave) info('Carrito conservado', 'Detectamos cambios durante el guardado y mantuvimos el carrito actualizado para que puedas revisarlo.')
      success('Prueba local guardada', 'No se ha enviado ningún pedido real ni se ha cobrado.', 2600)
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'No se pudo registrar la solicitud en este momento.'
      setError('checkout', message)
      setConfirmation(null)
      error('No se pudo registrar la solicitud', message)
    } finally {
      dismiss(progressToastId)
      setLoading('checkout', false)
    }
  }

  const retryDtiArtworkUpload = async () => {
    if (!dtiOrderAccess) return
    const file = dtiRetryFile ?? getDtiArtwork(dtiOrderAccess.itemId)
    if (!file) {
      setDtiStatus('Selecciona de nuevo el archivo para continuar el mismo pedido. No se creará otro pedido ni se iniciará un pago.')
      return
    }

    setLoading('checkout', true)
    setDtiStatus('Reintentando la subida al pedido QA existente…')
    try {
      const upload = await callDtiFunction<{ versionId: string; validation: string; reviewRequired: boolean }>(
        'dti-artwork', {},
        { file, orderId: dtiOrderAccess.orderId, orderToken: dtiOrderAccess.token, idempotencyKey: dtiIdempotencyKey(dtiOrderAccess.orderId) },
      )
      if (dtiClientAccepted && ['passed', 'manual_review'].includes(upload.validation)) {
        await callDtiFunction('dti-accept-artwork', { orderId: dtiOrderAccess.orderId, versionId: upload.versionId }, { orderToken: dtiOrderAccess.token })
      }
      forgetDtiArtwork(dtiOrderAccess.itemId)
      setDtiRetryFile(null)
      setDtiRemoteOrder(await callDtiFunction<DtiRemoteOrderResponse>('dti-orders', { orderId: dtiOrderAccess.orderId }, { method: 'GET', orderToken: dtiOrderAccess.token }))
      setDtiStatus(upload.reviewRequired || upload.validation === 'manual_review'
        ? 'El archivo llegó al mismo pedido y requiere revisión profesional. Aún no se ha iniciado ningún pago.'
        : `Archivo recibido y validado en el mismo pedido QA. ${dtiClientAccepted ? 'Aceptación del cliente registrada. ' : 'La aceptación del cliente sigue pendiente. '}Aún no se ha iniciado ningún pago.`)
    } catch (cause) {
      const message = cause instanceof TypeError && cause.message === 'Failed to fetch'
        ? 'El navegador no pudo completar la subida al backend QA. El pedido sigue guardado y no se creó otro ni se inició un pago; comprueba la conexión y reintenta aquí.'
        : cause instanceof Error ? cause.message : 'No se pudo subir el archivo al pedido QA.'
      setDtiStatus(message)
    } finally {
      setLoading('checkout', false)
    }
  }

  const activeSummary = submittedSummary ?? summary
  const vatAlreadyIncluded = activeSummary.items.length > 0 && activeSummary.items.every((item) => item.pricing.vatIncluded) && activeSummary.shipping.vatIncluded
  const canRetryDtiArtwork = dtiOrderCanRetryArtwork(
    typeof dtiRemoteOrder?.order?.status === 'string' ? dtiRemoteOrder.order.status : undefined,
  )

  return (
    <section className={`page checkout-page${dtiOnly ? ' dti-checkout-page' : ''}${step !== 'success' ? ' checkout-page--action-visible' : ''}`} ref={pageRef}>
      <div className="page-hero" data-animate="hero">
        <p className="eyebrow">{pricingContent.checkout.heroEyebrow}</p>
        <h1>{pricingContent.checkout.heroTitle}</h1>
        <p>{pricingContent.checkout.heroDescription}</p>
      </div>

      <p className="inline-notice" role="note">{dtiOnly && dtiBackendConfigured() ? 'Checkout DTI QA. El archivo se envía al entorno de pruebas y Stripe está limitado al modo TEST. No se procesan cobros reales.' : 'Vista local de prueba. La configuración, el resumen y el nombre de archivo permanecen en este navegador; el archivo no se sube ni se conserva para descarga o reenvío. Al confirmar solo se guarda una referencia local de demostración y no se realiza ningún cobro.'}</p>
      {dtiStatus ? <p className="inline-notice" role="status">{dtiStatus}</p> : null}

      <div data-animate="reveal">
        <CheckoutStepRail activeStep={step} steps={checkoutSteps} />
      </div>

      {dtiOnly && cartItems.length > 0 ? <>
        <div className="dti-checkout-summary-strip" aria-live="polite">
          <div><span>DTI INNURO</span><strong>{dtiMeters > 0 ? `${dtiMeters} m · 55 cm útil` : 'Metraje pendiente'}</strong></div>
          <div><span>{activeSummary.shipping.requiresQuote ? 'PRODUCTOS · ENTREGA A CONFIRMAR' : 'TOTAL · IVA INCLUIDO'}</span><strong>{formatCurrency(activeSummary.total)}</strong></div>
        </div>
        <div className="dti-checkout-facts">
          <p><strong>PNG / PDF</strong><span>Se imprimen directamente solo después de superar la validación técnica del servidor.</span></p>
          <p><strong>AI / PSD / SVG / CDR</strong><span>Requieren revisión profesional antes de aprobar producción.</span></p>
          <p><strong>Preparación y transporte</strong><span>{dtiPreparation?.label ?? 'Plazo bajo consulta'} · transporte adicional. {dtiCutoffCopy}</span></p>
        </div>
      </> : null}

      <div className="split-grid cart-layout checkout-layout--premium" data-animate="reveal">
        <article className="content-card" data-animate="panel" data-cursor-zone="conversion">
          {step === 'review' ? (
            <>
              <p className="section-label">Revision final</p>
              <h2>{pricingContent.checkout.reviewTitle}</h2>
              {cartItems.length === 0 ? (
                <div className="empty-state premium-empty-state">
                  <p>Tu carrito esta vacio. Anade productos antes de pasar a este paso.</p>
                  <a className="card-link" href={continueShoppingHref}>
                    {publicationPolicy.dtiOnlyMode ? 'Volver a DTI Innuro' : 'Volver al catalogo'}
                  </a>
                </div>
              ) : (
                <>
                  {unpublishedCartItems.length > 0 ? <p className="inline-notice" role="alert">Esta tienda está publicando DTI. Elimina del carrito los productos que todavía no están disponibles antes de continuar.</p> : null}
                  <div className="checkout-list">
                    {cartItems.map((item) => {
                      const preparationNotice = getCartLinePreparationNotice(item)
                      return <div className="checkout-item" key={item.id}>
                        <div>
                          <h3>{item.productName}</h3>
                          <p>{getOrderItemSummary(item).join(' | ') || item.artwork.fileName}</p>
                          <p className="file-meta">
                            Archivo: {item.artwork.fileName} | Estado: {formatArtworkAcceptanceStatus(item.artwork.acceptance)}
                          </p>
                          {preparationNotice ? <p className="file-meta">Preparación de esta línea: {preparationNotice}. Empieza según el corte de las 18:30 Europe/Madrid, tras validar el archivo y confirmar el pago. El transporte se suma aparte.</p> : null}
                          {needsArtworkApproval(item) ? (
                            <p className="field-error">
                              Falta aceptar este archivo o solicitar ayuda de diseno Ridaos antes de confirmar.
                            </p>
                          ) : null}
                        </div>
                        <strong>{formatCurrency(item.pricing.total * (item.lineQuantity ?? 1))}</strong>
                      </div>
                    })}
                  </div>
                  <ul className="hint-list">
                    <li>Antes de confirmar, revisa que el archivo y la configuracion coincidan con cada producto.</li>
                  <li>Usaremos esta informacion para preparar tu solicitud, no para activar produccion automatica.</li>
                    <li>Si un archivo no esta listo, puedes continuar solo cuando se haya solicitado ayuda de diseno.</li>
                  </ul>
                  {errors.artwork ? <p className="field-error">{errors.artwork}</p> : null}
                  <div className="form-actions">
                    <button
                      className="action-button"
                      disabled={!canAdvance}
                      onClick={() => {
                        setStep('shipping')
                        info('Revision completada', 'Ahora solo falta confirmar tus datos de entrega.', 1800)
                      }}
                      type="button"
                    >
                      Continuar a entrega
                    </button>
                  </div>
                </>
              )}
            </>
          ) : null}

          {step === 'shipping' ? (
            <>
              <p className="section-label">Entrega</p>
              <h2>{pricingContent.checkout.shippingTitle}</h2>
              <div className="configurator-form">
                <label className="field-group" htmlFor="checkout-name">
                  <span className="field-label">Nombre</span>
                  <input aria-describedby={errors.name ? 'checkout-name-error' : undefined} aria-invalid={Boolean(errors.name)} autoComplete="name" autoCapitalize="words" className="form-input" id="checkout-name" name="name" onChange={handleFieldChange('name')} required type="text" value={customer.name} />
                  {errors.name ? <span className="field-error" id="checkout-name-error" role="alert">{errors.name}</span> : null}
                </label>
                <label className="field-group" htmlFor="checkout-email">
                  <span className="field-label">Email</span>
                  <input aria-describedby={errors.email ? 'checkout-email-error' : undefined} aria-invalid={Boolean(errors.email)} autoComplete="email" autoCapitalize="none" className="form-input" id="checkout-email" inputMode="email" name="email" onChange={handleFieldChange('email')} required type="email" value={customer.email} />
                  {errors.email ? <span className="field-error" id="checkout-email-error" role="alert">{errors.email}</span> : null}
                </label>
                <label className="field-group" htmlFor="checkout-phone">
                  <span className="field-label">Telefono</span>
                  <input aria-describedby={errors.phone ? 'checkout-phone-error' : undefined} aria-invalid={Boolean(errors.phone)} autoComplete="tel" className="form-input" id="checkout-phone" inputMode="tel" name="tel" onChange={handleFieldChange('phone')} required type="tel" value={customer.phone} />
                  {errors.phone ? <span className="field-error" id="checkout-phone-error" role="alert">{errors.phone}</span> : null}
                </label>
                {!dtiOnly ? <>
                  <CheckoutBillingFields
                    canUseShippingAddress={summary.shipping.id !== 'pickup'}
                    error={errors.billing}
                    onChange={(key, nextValue) => setBillingDetails((current) => ({ ...current, [key]: nextValue }))}
                    onUseShippingAddressChange={setBillingAddressSameAsShipping}
                    useShippingAddress={billingAddressSameAsShipping}
                    value={billingDetails}
                  />
                  {summary.shipping.id !== 'pickup' ? <CheckoutShippingAddressFields
                    error={errors.shipping}
                    onChange={(key, nextValue) => setShippingAddress((current) => ({ ...current, [key]: nextValue }))}
                    value={shippingAddress}
                  /> : null}
                </> : null}
                {dtiOnly && cartShippingMethod !== 'pickup' ? <>
                  <label className="field-group" htmlFor="dti-address"><span className="field-label">Dirección de envío</span><input aria-describedby={errors.cart ? 'dti-delivery-error' : undefined} aria-invalid={Boolean(errors.cart)} autoComplete="street-address" className="form-input" id="dti-address" name="street-address" required value={dtiAddress.line1} onChange={(event) => setDtiAddress((current) => ({ ...current, line1: event.target.value }))} /></label>
                  <label className="field-group" htmlFor="dti-city"><span className="field-label">Municipio</span><input aria-describedby={errors.cart ? 'dti-delivery-error' : undefined} aria-invalid={Boolean(errors.cart)} autoComplete="address-level2" className="form-input" id="dti-city" name="address-level2" required value={dtiAddress.city} onChange={(event) => setDtiAddress((current) => ({ ...current, city: event.target.value }))} /></label>
                  <label className="field-group" htmlFor="dti-province"><span className="field-label">Provincia</span><input aria-describedby={errors.cart ? 'dti-delivery-error' : undefined} aria-invalid={Boolean(errors.cart)} autoComplete="address-level1" className="form-input" id="dti-province" name="address-level1" required value={dtiAddress.province} onChange={(event) => setDtiAddress((current) => ({ ...current, province: event.target.value }))} /></label>
                  <label className="field-group" htmlFor="dti-postal"><span className="field-label">Código postal peninsular</span><input aria-describedby={errors.cart ? 'dti-delivery-error' : undefined} aria-invalid={Boolean(errors.cart)} autoComplete="postal-code" className="form-input" inputMode="numeric" maxLength={5} id="dti-postal" name="postal-code" pattern="[0-9]{5}" required value={dtiAddress.postalCode} onChange={(event) => setDtiAddress((current) => ({ ...current, postalCode: event.target.value }))} /></label>
                </> : null}
                {errors.cart ? <p className="field-error" id="dti-delivery-error" role="alert">{errors.cart}</p> : null}
                {errors.artwork ? <p className="field-error">{errors.artwork}</p> : null}
                <ul className="hint-list">
                  <li>Usamos estos datos para preparar la entrega y la confirmacion de la solicitud.</li>
                  <li>El metodo de entrega elegido en el carrito se mantiene aqui para que no pierdas contexto.</li>
                  <li>Si no tienes el archivo final aceptado, vuelve a la PDP o solicita ayuda de diseno.</li>
                </ul>
                <div className="form-actions">
                  <button className="action-button action-button-muted" onClick={() => setStep('review')} type="button">
                    Volver a revision
                  </button>
                  <button
                    className="action-button"
                    onClick={() => {
                      if (!validateCustomer()) {
                        error('Revisa tus datos', 'Completa los datos de contacto y entrega antes de confirmar.')
                        return
                      }
                      setStep('payment')
                      info('Datos revisados', 'La solicitud ya puede pasar al paso de confirmacion.', 1800)
                    }}
                    type="button"
                  >
                    Continuar a confirmacion
                  </button>
                </div>
              </div>
            </>
          ) : null}

          {step === 'payment' ? (
            <>
              <p className="section-label">Confirmacion</p>
              <h2>{pricingContent.checkout.paymentTitle}</h2>
              {dtiOnly ? <>
                <p className="inline-notice">{dtiBackendConfigured() ? 'Se registrará un pedido de prueba y se validará el archivo en servidor. La aceptación del cliente, revisión técnica y aprobación de presupuesto son estados separados.' : 'El pedido real de prueba no está disponible hasta configurar un proyecto Supabase QA aislado.'}</p>
                {dtiOrderAccess ? <div className="content-card">
                  <p>Pedido QA: {dtiOrderAccess.orderId}</p>
                  {canRetryDtiArtwork ? <>
                    <label className="field-group" htmlFor="dti-artwork-retry">
                      <span>Archivo del mismo pedido</span>
                      <input id="dti-artwork-retry" type="file" accept=".png,.pdf,.ai,.psd,.svg,.cdr" onChange={(event) => {
                        const file = event.target.files?.[0] ?? null
                        setDtiRetryFile(file)
                        if (file) rememberDtiArtwork(dtiOrderAccess.itemId, file)
                      }} />
                      <small>Vuelve a seleccionar el arte si hace falta. El reintento usa la clave idempotente del pedido actual.</small>
                    </label>
                    <button className="action-button action-button-muted" disabled={loading || !(dtiRetryFile ?? getDtiArtwork(dtiOrderAccess.itemId))} type="button" onClick={retryDtiArtworkUpload}>
                      Reintentar subida de archivo
                    </button>
                  </> : <p className="inline-notice">La referencia de archivo ya está vinculada a un intento de pago; no se puede sustituir mientras el pedido esté en esta fase.</p>}
                  <button className="action-button action-button-muted" type="button" onClick={async () => {
                    try {
                      const order = await callDtiFunction<DtiRemoteOrderResponse>('dti-orders', { orderId: dtiOrderAccess.orderId }, { method: 'GET', orderToken: dtiOrderAccess.token })
                      setDtiRemoteOrder(order)
                      if (order.order.paymentStatus === 'paid') setDtiStatus('Pago de prueba confirmado en Stripe TEST; no se ha realizado ningún cobro real. La revisión técnica del archivo sigue pendiente.')
                    }
                    catch (cause) { setDtiStatus(cause instanceof Error ? cause.message : 'No se pudo actualizar el pedido.') }
                  }}>Consultar estado y presupuesto</button>
                  {typeof dtiRemoteOrder?.order?.status === 'string' ? <div className="inline-notice" role="status">
                    <strong>Estado del pedido: {getDtiCheckoutOrderStatusLabel(
                      dtiRemoteOrder.order.status,
                      typeof dtiRemoteOrder.latestArtwork?.validation === 'string' ? dtiRemoteOrder.latestArtwork.validation : null,
                    )}</strong>
                    {typeof dtiRemoteOrder.order.trackingReference === 'string' ? <p>Referencia de seguimiento: {dtiRemoteOrder.order.trackingReference}</p> : null}
                    {typeof dtiRemoteOrder.order.dispatchedAt === 'string' ? <p>Despachado el {new Date(dtiRemoteOrder.order.dispatchedAt).toLocaleDateString('es-ES')}</p> : null}
                    {typeof dtiRemoteOrder.order.pickedUpAt === 'string' ? <p>Recogido el {new Date(dtiRemoteOrder.order.pickedUpAt).toLocaleDateString('es-ES')}</p> : null}
                  </div> : null}
                  <DtiAdaptationQuoteCard
                    requested={dtiRemoteOrder?.order?.adaptationRequested === true}
                    quote={dtiRemoteOrder?.adaptationQuote}
                    orderToken={dtiOrderAccess?.token}
                    onRefresh={async () => {
                      if (!dtiOrderAccess) return
                      setDtiRemoteOrder(await callDtiFunction<DtiRemoteOrderResponse>('dti-orders', { orderId: dtiOrderAccess.orderId }, { method: 'GET', orderToken: dtiOrderAccess.token }))
                    }}
                  />
                  {dtiRemoteOrder?.order?.adaptationRequested === true && typeof dtiRemoteOrder.order.adaptationBrief === 'string' ? <div className="inline-notice">
                    <strong>Descripción de adaptación registrada</strong>
                    <p>{dtiRemoteOrder.order.adaptationBrief}</p>
                    {typeof dtiRemoteOrder.order.adaptationConsentAt === 'string' ? <small>Consentimiento registrado el {new Date(dtiRemoteOrder.order.adaptationConsentAt).toLocaleString('es-ES')}.</small> : null}
                  </div> : null}
                  {dtiRemoteOrder?.latestArtwork?.versionId && ['passed', 'manual_review'].includes(String(dtiRemoteOrder.latestArtwork.validation)) && !dtiRemoteOrder.latestArtwork.clientAcceptedAt ? <button className="action-button action-button-muted" type="button" onClick={async () => {
                    try {
                      await callDtiFunction('dti-accept-artwork', { orderId: dtiOrderAccess.orderId, versionId: dtiRemoteOrder.latestArtwork!.versionId }, { orderToken: dtiOrderAccess.token })
                      setDtiRemoteOrder(await callDtiFunction<DtiRemoteOrderResponse>('dti-orders', { orderId: dtiOrderAccess.orderId }, { method: 'GET', orderToken: dtiOrderAccess.token }))
                      setDtiStatus('Aceptación del cliente registrada. Esto no sustituye la revisión técnica ni autoriza producción.')
                    } catch (cause) { setDtiStatus(cause instanceof Error ? cause.message : 'No se pudo aceptar la versión.') }
                  }}>Aceptar esta versión de archivo</button> : null}
                  {dtiRemoteOrder?.latestArtwork?.validation === 'passed' && dtiRemoteOrder.latestArtwork.clientAcceptedAt && (!cartItems[0]?.configuration.adaptationRequested && !cartItems[0]?.pricing.quoteRequired || dtiRemoteOrder.adaptationQuote?.status === 'approved') && dtiStripeTestConfigured()
                    ? dtiRemoteOrder.order.paymentStatus === 'paid' ? <p className="inline-notice" role="status">Pago de prueba confirmado en Stripe TEST; no se ha realizado ningún cobro real. La revisión técnica del archivo sigue pendiente.</p> : <DtiStripePayment key={dtiOrderAccess.orderId} orderId={dtiOrderAccess.orderId} orderToken={dtiOrderAccess.token} />
                    : null}
                  {dtiRemoteOrder?.latestArtwork?.validation === 'passed' && dtiRemoteOrder.latestArtwork.clientAcceptedAt && (!cartItems[0]?.configuration.adaptationRequested && !cartItems[0]?.pricing.quoteRequired || dtiRemoteOrder.adaptationQuote?.status === 'approved') && !dtiStripeTestConfigured()
                    ? <p className="inline-notice">Archivo validado y aceptado. El pago test está desactivado porque falta configurar la clave pública `pk_test_`.</p>
                    : null}
                </div> : null}
              </> : <div className="shipping-option-list payment-option-list">
                {paymentMocks.map((payment) => (
                  <button
                    className={`shipping-option${selectedPayment === payment.id ? ' is-active' : ''}`}
                    key={payment.id}
                    onClick={() => setSelectedPayment(payment.id)}
                    type="button"
                  >
                  <strong>{payment.label}</strong>
                  <span>{payment.description}</span>
                  </button>
                ))}
              </div>}
              {uiError ? <p className="field-error">{uiError}</p> : null}
              {loading ? <p className="inline-notice">Registrando tu solicitud...</p> : null}
              <CommercialNotice className="checkout-notice" items={dtiOnly ? dtiCheckoutNoticeItems : undefined} title="Resumen de cierre" />
              <div className="summary-list compact-summary">
                {cartItems.map((item) => (
                  <div className="summary-row" key={`artwork-${item.id}`}>
                    <span>{item.productName}</span>
                    <strong>{formatArtworkAcceptanceStatus(item.artwork.acceptance)}</strong>
                  </div>
                ))}
              </div>
              {errors.artwork && !dtiOnly ? <p className="field-error">{errors.artwork}</p> : null}
              {pendingArtworkItems.length ? (
                <p className="inline-notice">
                  Puedes enviar la solicitud sin archivo final aceptado solo cuando hayas pedido ayuda de diseno Ridaos.
                </p>
              ) : (
                <p className="inline-notice">
                  Antes de confirmar, revisa que el archivo y la configuracion coincidan. Usaremos esta informacion para preparar tu solicitud.
                </p>
              )}
              {dtiOnly ? <label className="field-group" htmlFor="dti-client-acceptance"><span><input aria-describedby={errors.artwork ? 'dti-acceptance-error' : undefined} aria-invalid={Boolean(errors.artwork)} id="dti-client-acceptance" type="checkbox" checked={dtiClientAccepted} onChange={(event) => {
                setDtiClientAccepted(event.target.checked)
                if (event.target.checked) setErrors((current) => ({ ...current, artwork: undefined }))
              }} /> Confirmo que el archivo corresponde a mi diseño y acepto esta versión como referencia del pedido.</span><small>Esta aceptación del cliente no equivale a aprobación técnica ni autoriza producción.</small></label> : null}
              {dtiOnly && isDtiMarketingConsentCaptureEnabled() ? <label className="field-group" htmlFor="dti-marketing-consent"><span><input id="dti-marketing-consent" type="checkbox" checked={dtiMarketingConsent} onChange={(event) => setDtiMarketingConsent(event.target.checked)} /> {DTI_MARKETING_NOTICE_TEXT}</span><small>Consentimiento comercial opcional, separado de los avisos transaccionales. Puedes retirarlo desde el enlace de baja de cada comunicación.</small></label> : dtiOnly ? <p className="inline-notice">Las preferencias comerciales están desactivadas en esta versión. Los mensajes sobre el pedido, si fueran necesarios, seguirán siendo transaccionales.</p> : null}
              {dtiOnly && errors.artwork ? <p className="field-error" id="dti-acceptance-error" role="alert">{errors.artwork}</p> : null}
              <div className="form-actions">
                <button className="action-button action-button-muted" onClick={() => setStep('shipping')} type="button">
                  Volver a entrega
                </button>
                <button className="action-button" data-cursor="sales" disabled={loading || (dtiOnly && (!dtiBackendConfigured() || Boolean(dtiOrderAccess) || !dtiClientAccepted))} onClick={handleSubmit} type="button">
                  {dtiOnly ? 'Crear pedido de prueba' : 'Enviar solicitud'}
                </button>
              </div>
            </>
          ) : null}

          {step === 'success' && confirmation ? (
            <>
              <p className="section-label">Confirmacion</p>
              <h2>{pricingContent.checkout.successTitle}</h2>
              <div className="summary-list">
                <div className="summary-row">
                  <span>Solicitud</span>
                  <strong>{confirmation.id} · local</strong>
                </div>
                <div className="summary-row">
                  <span>Cliente</span>
                  <strong>{confirmation.customer.name}</strong>
                </div>
                <div className="summary-row">
                  <span>Modalidad de cierre</span>
                  <strong>Sin pago · prueba local</strong>
                </div>
                <div className="summary-row summary-row-total">
                  <span>Total estimado</span>
                  <strong>{formatCurrency(confirmation.total)}</strong>
                </div>
              </div>
              <OrderLifecycleTimeline status={confirmation.status} />
            </>
          ) : null}
        </article>

        <div className="summary-stack" data-animate="reveal">
          <article className="content-card premium-cart-summary" data-animate="panel" data-cursor-zone="conversion">
            <p className="section-label">Resumen de checkout</p>
            {cartItems.length === 0 ? (
              <p className="inline-notice" role="note">Añade un producto para calcular el precio y la entrega. No hay ningún importe pendiente.</p>
            ) : <div className="summary-list">
              <div className="summary-row">
                <span>{vatAlreadyIncluded ? 'Productos · IVA incluido' : 'Subtotal productos'}</span>
                <strong>{formatCurrency(activeSummary.subtotal)}</strong>
              </div>
              <div className="summary-row">
                <span>Entrega</span>
                <strong>{activeSummary.shipping.requiresQuote ? 'A confirmar' : formatCurrency(activeSummary.shipping.price)}</strong>
              </div>
              <p className="inline-notice checkout-shipping-summary" role="note">
                <strong>{activeSummary.shipping.label}.</strong> {activeSummary.shipping.description} {activeSummary.shipping.eta}
              </p>
              <div className="summary-row">
                <span>{vatAlreadyIncluded ? 'IVA incluido' : 'IVA incluido + adicional'}</span>
                <strong>{formatCurrency(activeSummary.taxes)}</strong>
              </div>
              <div className="summary-row">
                <span>Cupon</span>
                <strong>{activeSummary.coupon ? activeSummary.coupon.code : 'Sin cupon'}</strong>
              </div>
              {dtiRemoteOrder?.adaptationQuote?.status === 'approved' ? <>
                <div className="summary-row"><span>Adaptación aprobada · base</span><strong>{formatCurrency(Number(dtiRemoteOrder.adaptationQuote.net_cents) / 100)}</strong></div>
                <div className="summary-row"><span>IVA de adaptación</span><strong>{formatCurrency(Number(dtiRemoteOrder.adaptationQuote.vat_cents) / 100)}</strong></div>
              </> : null}
              <div className="summary-row summary-row-total">
                <span>{activeSummary.shipping.requiresQuote ? 'Productos · entrega pendiente' : 'Total estimado'}</span>
                <strong>{dtiRemoteOrder ? dtiValidatedServerTotalCents === null ? '—' : formatCurrency(dtiValidatedServerTotalCents / 100) : formatCurrency(activeSummary.total)}</strong>
              </div>
            </div>}
            {cartItems.length > 0 ? <ul className="hint-list">
              <li>El total mantiene entrega, impuestos y descuentos visibles antes de confirmar.</li>
              <li>La comprobacion inicial del archivo sigue separada para proteger medidas, formato y acabados.</li>
              {dtiOnly && dtiBackendConfigured() ? <li>El pedido de prueba se registra en QA. El pago permanece en Stripe TEST.</li> : <li>La prueba local conserva el resumen en este dispositivo; no se envía a Ridaos ni se cobra.</li>}
            </ul> : null}
          </article>

          {confirmation ? (
            <article className="content-card success-card" data-animate="panel" data-cursor-zone="conversion">
              <p className="section-label">Siguiente lectura</p>
              <p>
                Esta referencia solo existe en el almacenamiento local de prueba. No se envió al taller ni es un pedido real.
              </p>
            </article>
          ) : null}
        </div>
      </div>
    </section>
  )
}

export default Checkout
