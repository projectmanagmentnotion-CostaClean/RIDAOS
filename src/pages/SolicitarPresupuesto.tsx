import { useEffect, useMemo, useState } from 'react'
import CommercialNotice from '../components/CommercialNotice'
import ConfiguratorFieldRenderer from '../components/ConfiguratorFieldRenderer'
import CtaPanel from '../components/CtaPanel'
import PageShell from '../components/PageShell'
import SectionHeader from '../components/SectionHeader'
import { getQuoteServices } from '../lib/catalogSelectors'
import { clearLocalQuoteDraft, readLocalQuoteDraft, type LocalQuoteDraft } from '../features/cart/utils/localQuoteDraft.mjs'
import { publicRoutes } from '../lib/navigation'
import type { ConfiguratorField } from '../types/product'

type QuoteForm = {
  service: string
  details: string
  width: string
  height: string
}

const quoteFields: ConfiguratorField[] = [
  {
    key: 'details',
    type: 'textarea',
    label: 'Detalles del proyecto',
    required: true,
    rows: 5,
    hint: 'Describe acabados, soporte, instalacion, cantidad o cualquier contexto util.',
  },
  {
    key: 'width',
    type: 'text',
    label: 'Ancho (opcional)',
    hint: 'Ej. 320 cm',
  },
  {
    key: 'height',
    type: 'text',
    label: 'Alto (opcional)',
    hint: 'Ej. 180 cm',
  },
]

function normalizeServiceKey(rawValue: string | null, serviceOptions: ReturnType<typeof getQuoteServices>) {
  if (!rawValue) {
    return serviceOptions[0]?.key ?? ''
  }

  const normalized = rawValue.toLowerCase().replace(/[_\s]+/g, '-')
  const match = serviceOptions.find((service) => {
    const key = service.key.toLowerCase().replace(/[_\s]+/g, '-')
    const label = service.label.toLowerCase().replace(/[_\s]+/g, '-')
    return normalized === key || normalized === label || label.includes(normalized)
  })

  return match?.key ?? serviceOptions[0]?.key ?? ''
}

function getServiceFromLocationHash(serviceOptions: ReturnType<typeof getQuoteServices>) {
  const hash = window.location.hash
  const query = hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : ''
  const params = new URLSearchParams(query)

  return normalizeServiceKey(params.get('service'), serviceOptions)
}

function SolicitarPresupuesto() {
  const serviceOptions = useMemo(() => getQuoteServices(), [])
  const [localDraft] = useState<Omit<LocalQuoteDraft, 'version'> | null>(() => {
    try {
      return readLocalQuoteDraft(window.sessionStorage, serviceOptions.map((service) => service.key))
    } catch {
      return null
    }
  })
  const [form, setForm] = useState<QuoteForm>(() => ({
    service: localDraft?.serviceKey ?? serviceOptions[0]?.key ?? '',
    details: localDraft?.details ?? '',
    width: '',
    height: '',
  }))
  const [errors, setErrors] = useState<Partial<Record<keyof QuoteForm, string>>>({})
  const [previewReady, setPreviewReady] = useState(false)

  useEffect(() => {
    try {
      clearLocalQuoteDraft(window.sessionStorage)
    } catch {
      // The form remains available as a blank local draft when session storage is unavailable.
    }

    const applyHashService = () => {
      setForm((current) => ({
        ...current,
        service: getServiceFromLocationHash(serviceOptions),
      }))
    }

    applyHashService()
    window.addEventListener('hashchange', applyHashService)

    return () => {
      window.removeEventListener('hashchange', applyHashService)
    }
  }, [serviceOptions])

  const selectedService = useMemo(
    () => serviceOptions.find((service) => service.key === form.service) ?? serviceOptions[0],
    [form.service, serviceOptions],
  )

  const setField = (field: keyof QuoteForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
    setPreviewReady(false)
  }

  const handleSubmit = () => {
    const nextErrors: Partial<Record<keyof QuoteForm, string>> = {}

    if (!form.details.trim()) {
      nextErrors.details = 'Describe el proyecto para que podamos preparar la propuesta.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setPreviewReady(false)
      return
    }

    setPreviewReady(true)
  }

  return (
    <PageShell className="quote-page premium-page">
      <SectionHeader
        className="premium-hero quote-hero"
        description="Prepara un borrador local para servicios, materiales y proyectos a medida. En esta versión no se transmite ni se crea una solicitud comercial."
        eyebrow="Solicitud de presupuesto"
        hero
        title="Proyectos personalizados con lectura comercial directa."
      />

      <div className="split-grid quote-layout" data-animate="reveal" data-scroll-section>
        <article className="content-card quote-form-panel hover-lift" data-animate="panel" data-cursor-zone="conversion" tabIndex={0}>
          <SectionHeader eyebrow="Servicio" title="Define el alcance del proyecto." />
          <p className="inline-notice" role="note">
            Prototipo local: este formulario no envía solicitudes ni carga archivos. No introduzcas datos personales ni información confidencial.
          </p>

          <div className="service-selector-grid">
            {serviceOptions.map((service) => (
              <button
                className={`service-selector-card${form.service === service.key ? ' is-selected' : ''}`}
                data-cursor="sales"
                aria-pressed={form.service === service.key}
                key={service.key}
                onClick={() => setField('service', service.key)}
                type="button"
              >
                {service.label}
              </button>
            ))}
          </div>

          <div className="configurator-form">
            {quoteFields.map((field) => (
              <ConfiguratorFieldRenderer
                error={errors[field.key as keyof QuoteForm]}
                field={field}
                key={field.key}
                onChange={(key, value) => setField(key as keyof QuoteForm, value)}
                value={form[field.key as keyof QuoteForm] ?? ''}
              />
            ))}

            <div className="form-actions">
              <button className="action-button" data-cursor="sales" onClick={handleSubmit} type="button">
                Preparar borrador local
              </button>
            </div>
          </div>
        </article>

        <div className="summary-stack">
          <CommercialNotice items={selectedService?.legalNotes ?? []} />

          <article className="content-card quote-summary-panel hover-lift" data-animate="panel" data-cursor-zone="conversion" tabIndex={0}>
            <SectionHeader eyebrow="Borrador local" title="Resumen de la configuración." />
            <div className="summary-list">
              <div className="summary-row">
                <span>Servicio</span>
                <strong>{selectedService?.label ?? 'Por definir'}</strong>
              </div>
              <div className="summary-row">
                <span>Medidas</span>
                <strong>
                  {form.width || form.height ? `${form.width || '-'} x ${form.height || '-'}` : 'Por definir'}
                </strong>
              </div>
              <div className="summary-row">
                  <span>Configuración</span>
                  <strong>{localDraft?.productName ?? 'Proyecto general'}</strong>
              </div>
              <div className="summary-row">
                  <span>Archivos</span>
                  <strong>No adjuntados en esta vista</strong>
              </div>
              <div className="summary-row summary-row-total">
                <span>Estado</span>
                  <strong>Borrador local · sin enviar</strong>
              </div>
            </div>
          </article>

          {previewReady ? (
            <div role="status" aria-live="polite">
              <CtaPanel
                actions={
                  <a className="card-link" href={localDraft?.productHref || publicRoutes.catalogo}>
                    {localDraft ? 'Volver a la configuración' : 'Volver al catálogo'}
                  </a>
                }
                className="success-card quote-success-panel"
                description="No se ha enviado a Ridaos ni guardado en un servidor. Tampoco se ha creado una propuesta comercial ni se han cargado archivos."
                label="Vista previa local"
                title="Tu borrador está listo para revisar."
              />
            </div>
          ) : (
            <article className="content-card hover-lift" data-animate="panel" data-cursor="interactive" tabIndex={0}>
              <SectionHeader eyebrow="Siguiente paso" title="Prepara el borrador antes de salir." />
              <ul className="hint-list">
                <li>Selecciona el servicio y revisa sus medidas y detalles.</li>
                <li>La vista previa se prepara en esta sesión y no se envía al equipo comercial.</li>
                <li>Esta pantalla no permite adjuntar archivos ni recibir una propuesta.</li>
              </ul>
            </article>
          )}
        </div>
      </div>
    </PageShell>
  )
}

export default SolicitarPresupuesto
