import { useRef, useState } from 'react'
import { callDtiFunction } from '../dtiCheckout'
import { getDtiAdaptationQuoteStatusLabel } from '../dtiOrderPresentation.mjs'
import type { DtiAdaptationQuote } from '../useDtiGuestOrder'
import './DtiAdaptationQuoteCard.css'

type QuoteDecision = 'approved' | 'rejected'

type Props = {
  requested: boolean
  quote: DtiAdaptationQuote | null | undefined
  orderToken?: string
  onRefresh: () => Promise<void>
}

const formatCurrency = (value: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(value)

export function DtiAdaptationQuoteCard({ requested, quote, orderToken, onRefresh }: Props) {
  const [pending, setPending] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const busy = useRef(false)

  if (!requested) return null

  const decide = async (decision: QuoteDecision) => {
    if (!quote || busy.current || quote.status !== 'awaiting_customer_approval') return
    busy.current = true
    setPending(true)
    setFeedback('Guardando tu decisión…')
    setError('')
    try {
      await callDtiFunction('dti-adaptation-quotes', { action: 'decide', quoteId: quote.id, decision }, { orderToken })
      setFeedback(decision === 'approved'
        ? 'Presupuesto aprobado. El pago continúa bloqueado hasta que el archivo cumpla sus requisitos técnicos.'
        : 'Presupuesto rechazado. No se realizará ningún cobro por adaptación.')
      try { await onRefresh() }
      catch { setFeedback('La decisión se guardó. No pudimos actualizar el estado; vuelve a consultar el pedido.') }
    } catch (cause) {
      setFeedback('')
      const message = cause instanceof Error ? cause.message : ''
      setError(message === 'forbidden'
        ? 'No se pudo verificar el acceso a este presupuesto. Actualiza el pedido e inténtalo de nuevo.'
        : message === 'quote_already_decided'
          ? 'Este presupuesto ya tiene una decisión. Actualiza el pedido para ver el estado vigente.'
          : 'No se pudo guardar la decisión. Comprueba la conexión y vuelve a consultar el pedido.')
    } finally {
      busy.current = false
      setPending(false)
    }
  }

  return (
    <article className="dti-adaptation-quote" aria-labelledby="dti-adaptation-quote-title">
      <p className="dti-adaptation-quote__eyebrow">Adaptación profesional · 35 €/hora + IVA</p>
      <h2 id="dti-adaptation-quote-title">Presupuesto de adaptación</h2>
      {quote ? <>
        <div className="dti-adaptation-quote__status" aria-live="polite" aria-busy={pending}>
          <span>Estado</span><strong>{getDtiAdaptationQuoteStatusLabel(quote.status)}</strong>
          <small>Versión {quote.quote_version} · {new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeZone: 'Europe/Madrid' }).format(new Date(quote.created_at))}</small>
        </div>
        <dl className="dti-adaptation-quote__breakdown">
          <div><dt>Trabajo estimado</dt><dd>{quote.hours} h × {formatCurrency(quote.hourly_rate_cents / 100)} + IVA</dd></div>
          <div><dt>Base imponible</dt><dd>{formatCurrency(quote.net_cents / 100)}</dd></div>
          <div><dt>IVA</dt><dd>{formatCurrency(quote.vat_cents / 100)}</dd></div>
          <div className="dti-adaptation-quote__total"><dt>Total de adaptación</dt><dd>{formatCurrency(quote.total_cents / 100)}</dd></div>
        </dl>
        <p className="dti-adaptation-quote__notice">{quote.status === 'awaiting_customer_approval'
          ? 'Necesitamos tu aprobación antes del pago. La aprobación del presupuesto no aprueba técnicamente el archivo ni autoriza producción.'
          : quote.status === 'approved'
            ? 'El presupuesto está aprobado. El pago sigue sujeto a la validación técnica del archivo; esta aprobación no autoriza producción.'
            : quote.status === 'rejected'
              ? 'Has rechazado este presupuesto. No se iniciará un pago por adaptación.'
              : 'Este presupuesto ya no está vigente. Consulta el estado actualizado con el equipo Ridaos.'}</p>
        {quote.status === 'awaiting_customer_approval' ? <div className="dti-adaptation-quote__actions">
          <button disabled={pending} onClick={() => void decide('approved')} type="button">{pending ? 'Guardando…' : 'Aprobar presupuesto'}</button>
          <button className="dti-adaptation-quote__reject" disabled={pending} onClick={() => void decide('rejected')} type="button">{pending ? 'Guardando…' : 'Rechazar presupuesto'}</button>
        </div> : null}
      </> : <>
        <p className="dti-adaptation-quote__pending" role="status">Solicitud de adaptación registrada. Pendiente de valoración del equipo.</p>
        <p className="dti-adaptation-quote__notice">Usaremos el archivo DTI de este pedido. El presupuesto aparecerá aquí cuando esté preparado. No se iniciará ningún pago mientras siga pendiente.</p>
      </>}
      {feedback ? <p className="dti-adaptation-quote__feedback" role="status" aria-live="polite">{feedback}</p> : null}
      {error ? <p className="dti-adaptation-quote__error" role="alert">{error}</p> : null}
    </article>
  )
}
