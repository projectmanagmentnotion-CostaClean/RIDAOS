import { useMemo, useState } from 'react'
import PageShell from '../components/PageShell'
import SectionHeader from '../components/SectionHeader'
import {
  commerceTransactionalTemplateKeys,
  renderCommerceTransactionalDraft,
  type CommerceTransactionalTemplateKey,
} from '../features/email-experience/commerceTransactionalDrafts.mjs'
import './CommerceEmailPreviews.css'

const labels: Record<CommerceTransactionalTemplateKey, string> = {
  order_received: 'Solicitud de pedido recibida',
  artwork_received: 'Archivo recibido',
  artwork_review: 'Revisión técnica requerida',
  artwork_approved: 'Revisión técnica registrada',
  quote_ready: 'Presupuesto disponible',
  payment_confirmed: 'Pago confirmado',
  production_started: 'Producción iniciada',
  order_dispatched: 'Pedido despachado',
  ready_for_pickup: 'Listo para recogida',
  order_picked_up: 'Recogida registrada',
  thank_you: 'Agradecimiento',
}

function CommerceEmailPreviews() {
  const [templateKey, setTemplateKey] = useState<CommerceTransactionalTemplateKey>('order_received')
  const [previewWidth, setPreviewWidth] = useState<'mobile' | 'desktop'>(() => (
    window.matchMedia('(max-width: 760px)').matches ? 'mobile' : 'desktop'
  ))
  const draft = useMemo(() => renderCommerceTransactionalDraft({
    templateKey,
    displayName: 'Cliente de demostración',
    orderReference: 'RIDAOS-DEMO-001',
    stateLabel: 'Vista previa local',
  }), [templateKey])

  return (
    <PageShell className="premium-page commerce-email-previews">
      <SectionHeader
        className="premium-hero"
        description="Revisión visual local de plantillas transaccionales con contenido ficticio. No consulta pedidos ni contacta con clientes."
        eyebrow="Herramientas de desarrollo"
        hero
        stickerWords={['email', 'preview']}
        title="Vistas previas de email"
        titleLines={['EMAIL', 'PREVIEW']}
      />

      <section aria-label="Previsualización de plantilla transaccional" className="content-section commerce-email-preview-workspace">
        <div className="commerce-email-preview-controls content-card">
          <label htmlFor="commerce-email-template">Plantilla transaccional</label>
          <select
            id="commerce-email-template"
            onChange={(event) => setTemplateKey(event.target.value as CommerceTransactionalTemplateKey)}
            value={templateKey}
          >
            {commerceTransactionalTemplateKeys.map((key) => (
              <option key={key} value={key}>{labels[key]}</option>
            ))}
          </select>

          <label htmlFor="commerce-email-preview-width">Ancho de vista previa</label>
          <select
            id="commerce-email-preview-width"
            onChange={(event) => setPreviewWidth(event.target.value as 'mobile' | 'desktop')}
            value={previewWidth}
          >
            <option value="mobile">Móvil · 390 px</option>
            <option value="desktop">Escritorio · 600 px</option>
          </select>

          <p className="commerce-email-preview-subject"><strong>Asunto:</strong> {draft.subject}</p>
          <div className="commerce-email-preview-notice" role="status">
            <strong>Borrador local · envío desactivado</strong>
            <span>El nombre, la referencia y el estado son ficticios. Esta pantalla no envía ni guarda mensajes.</span>
          </div>
        </div>

        <div
          aria-label={`Vista previa de email a ${previewWidth === 'mobile' ? '390' : '600'} píxeles de ancho`}
          className={`commerce-email-preview-frame-wrap is-${previewWidth}`}
          role="region"
          tabIndex={0}
        >
          <iframe
            className="commerce-email-preview-frame"
            sandbox=""
            srcDoc={draft.html}
            title={`Vista previa: ${labels[templateKey]}`}
          />
        </div>

        <details className="commerce-email-preview-text content-card">
          <summary>Ver versión de texto</summary>
          <pre>{draft.text}</pre>
        </details>
      </section>
    </PageShell>
  )
}

export default CommerceEmailPreviews
