import { useState } from 'react'
import {
  listTransactionalEmailTemplates,
  renderTransactionalEmailTemplate,
  type TransactionalEmailTemplateId,
} from '../email/transactionalEmailTemplates.mjs'

const sampleData = {
  customerName: 'Cliente de ejemplo',
  orderReference: 'RP-QA-0001',
  productName: 'DTI Innuro',
}

export function TransactionalEmailPreview() {
  const templates = listTransactionalEmailTemplates()
  const [selectedId, setSelectedId] = useState<TransactionalEmailTemplateId>(templates[0].id)
  const selectedTemplate = templates.find((template) => template.id === selectedId) ?? templates[0]
  const preview = renderTransactionalEmailTemplate(selectedTemplate.id, sampleData)

  return (
    <section aria-labelledby="transactional-email-preview-title" className="content-card">
      <div className="admin-control-card-head">
        <div>
          <p className="section-label">CORREOS TRANSACCIONALES · BORRADOR</p>
          <h2 id="transactional-email-preview-title">Plantillas para revisión</h2>
        </div>
        <span className="status-badge status-muted">Solo vista previa</span>
      </div>
      <p>Textos preparados para revisar. No se conectan a Brevo, no se envían y no confirman un pedido, pago ni producción sin el evento autorizado correspondiente.</p>
      <label className="field-group" htmlFor="transactional-email-template">
        <span className="field-label">Plantilla</span>
        <select
          className="form-input"
          id="transactional-email-template"
          onChange={(event) => setSelectedId(event.target.value as TransactionalEmailTemplateId)}
          value={selectedId}
        >
          {templates.map((template) => <option key={template.id} value={template.id}>{template.label}</option>)}
        </select>
      </label>
      <article aria-live="polite" className="admin-email-preview">
        <p><strong>Asunto:</strong> {preview.subject}</p>
        <p className="admin-email-preview__preheader">{preview.preheader}</p>
        {preview.paragraphs.map((paragraph, index) => <p key={`${selectedId}-${index}`}>{paragraph}</p>)}
      </article>
    </section>
  )
}
