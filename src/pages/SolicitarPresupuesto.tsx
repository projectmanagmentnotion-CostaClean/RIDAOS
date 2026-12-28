import { useEffect, useMemo, useState } from 'react'
import ConfiguratorFieldRenderer from '../components/ConfiguratorFieldRenderer'
import CtaPanel from '../components/CtaPanel'
import PageShell from '../components/PageShell'
import SectionHeader from '../components/SectionHeader'
import { businessContact, getQuoteMailtoHref, getQuoteWhatsAppHref } from '../config/businessContact.mjs'
import { clearLocalQuoteDraft, localQuoteSubmissionAdapter, readLocalQuoteDraft, type QuoteSubmissionAdapter } from '../features/quotes/quoteSubmissionAdapter.mjs'
import { getQuoteServices } from '../lib/catalogSelectors'
import { publicRoutes } from '../lib/navigation'
import type { ConfiguratorField } from '../types/product'

type QuoteForm = {
  service: string
  details: string
  width: string
  height: string
  fileName: string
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
  {
    key: 'fileName',
    type: 'file',
    label: 'Archivo de referencia (opcional)',
    accept: '.pdf,.ai,.eps,.svg,.png,.jpg,.jpeg,.tiff,.zip',
    hint: 'Adjunta un logo, boceto o arte final si ya lo tienes preparado.',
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

function getVehicleDetailsFromLocationHash() {
  const hash = window.location.hash
  const query = hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : ''
  const params = new URLSearchParams(query)
  const size = params.get('vehicleSize')
  const coverage = params.get('coverage')
  const validSizes = new Set(['S', 'M', 'L', 'XL'])
  const coverageLabels: Record<string, string> = {
    basica: 'Básica',
    parcial: 'Parcial',
    'semi-integral': 'Semi-integral',
    integral: 'Integral',
  }

  if (!size || !validSizes.has(size) || !coverage || !coverageLabels[coverage]) return ''

  return `Rotulación de furgoneta · tamaño ${size} · cobertura ${coverageLabels[coverage]}. Confirmar modelo del vehículo, medidas y alcance con el equipo.`
}

function getProjectDetailsFromLocationHash() {
  const hash = window.location.hash
  const query = hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : ''
  const brief = new URLSearchParams(query).get('brief')
  if (brief) return `Preferencia indicada: ${brief}. Confirmar el alcance y la viabilidad en la propuesta.`
  return getVehicleDetailsFromLocationHash()
}

function SolicitarPresupuesto({ submissionAdapter = localQuoteSubmissionAdapter }: { submissionAdapter?: QuoteSubmissionAdapter } = {}) {
  const serviceOptions = useMemo(() => getQuoteServices(), [])
  const [form, setForm] = useState<QuoteForm>(() => {
    const saved = readLocalQuoteDraft()
    const service = serviceOptions.some((option) => option.key === saved?.service) ? saved!.service : serviceOptions[0]?.key ?? ''
    return {
      service,
      details: saved?.details ?? '',
      width: saved?.width ?? '',
      height: saved?.height ?? '',
      fileName: saved?.fileName ?? '',
    }
  })
  const [errors, setErrors] = useState<Partial<Record<keyof QuoteForm, string>>>({})
  const [submitted, setSubmitted] = useState(() => Boolean(readLocalQuoteDraft()))
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    const applyHashService = () => {
      setForm((current) => ({
        ...current,
        service: getServiceFromLocationHash(serviceOptions),
        details: current.details || getProjectDetailsFromLocationHash(),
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
    setSubmitted(false)
    setSaveError('')
  }

  const handleSubmit = async () => {
    const nextErrors: Partial<Record<keyof QuoteForm, string>> = {}

    if (!form.details.trim()) {
      nextErrors.details = 'Describe el proyecto para que podamos preparar la propuesta.'
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      setSubmitted(false)
      return
    }

    setSaveError('')
    try {
      const result = await submissionAdapter.submit({
        service: form.service,
        details: form.details.trim(),
        width: form.width.trim(),
        height: form.height.trim(),
        fileName: form.fileName,
      })
      setSubmitted(result.status === 'local-only')
    } catch (error) {
      setSubmitted(false)
      setSaveError(error instanceof Error ? error.message : 'No se pudo guardar el borrador local.')
    }
  }

  const handleClearDraft = () => {
    clearLocalQuoteDraft()
    setForm({ service: serviceOptions[0]?.key ?? '', details: '', width: '', height: '', fileName: '' })
    setErrors({})
    setSubmitted(false)
    setSaveError('')
  }

  return (
    <PageShell className="quote-page premium-page">
      <SectionHeader
        className="premium-hero quote-hero"
        description="Prepara un borrador que se guarda en este navegador. El formulario no recopila datos de contacto ni transmite la solicitud."
        eyebrow="Solicitud de presupuesto"
        hero
        title="Prepara un borrador de proyecto."
      />

      <div className="split-grid quote-layout" data-animate="reveal" data-scroll-section>
        <article className="content-card quote-form-panel hover-lift" data-animate="panel" data-cursor-zone="conversion" tabIndex={0}>
          <SectionHeader eyebrow="Borrador local" title="Define el alcance del proyecto." />
          <p className="inline-notice" role="note">El borrador se guarda en el almacenamiento local de este navegador hasta que lo borres. No se envían datos ni archivos a Ridaos. Al continuar por correo o WhatsApp se abrirá un mensaje preparado; tú confirmarás el envío y adjuntarás el archivo manualmente si hace falta.</p>

          <div aria-label="Selecciona el servicio para tu presupuesto" className="service-selector-grid" role="group">
            {serviceOptions.map((service) => (
              <button
                aria-pressed={form.service === service.key}
                className={`service-selector-card${form.service === service.key ? ' is-selected' : ''}`}
                data-cursor="sales"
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
                onFileChange={(_, file) => setField('fileName', file?.name ?? '')}
                value={form[field.key as keyof QuoteForm] ?? ''}
              />
            ))}

            <div className="form-actions">
              <button className="action-button" data-cursor="sales" onClick={() => void handleSubmit()} type="button">
                Guardar borrador local
              </button>
              <button className="card-link" onClick={handleClearDraft} type="button">Borrar borrador local</button>
            </div>
            {saveError ? <p className="inline-notice" role="alert">{saveError}</p> : null}
          </div>
        </article>

        <div className="summary-stack">
          <article className="content-card quote-terms-note" role="note">
            <h2>Condiciones del servicio</h2>
            <p>Rotulación, wrapping y PPF se presupuestan según proyecto. La instalación y el desplazamiento se valoran para cada caso. Diseño gráfico: {businessContact.graphicDesignRate}, con presupuesto y aceptación previa. Este borrador no inicia una solicitud.</p>
          </article>

          <article className="content-card quote-summary-panel hover-lift" data-animate="panel" data-cursor-zone="conversion" tabIndex={0}>
            <SectionHeader eyebrow="Resumen local" title="Contenido de este borrador." />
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
                <span>Archivo</span>
                <strong>{form.fileName || 'No adjunto'}</strong>
              </div>
              <div className="summary-row">
                <span>Contacto</span>
                <strong>No recopilado en esta versión</strong>
              </div>
              <div className="summary-row summary-row-total">
                <span>Estado</span>
                <strong>{submitted ? 'Guardado en este navegador · no enviado' : 'Borrador local · no enviado'}</strong>
              </div>
            </div>
          </article>

          {submitted ? (
            <CtaPanel
              actions={
                <>
                  <a className="action-button action-link-button" href={getQuoteMailtoHref({ service: selectedService?.label, details: form.details.trim(), width: form.width.trim(), height: form.height.trim(), fileName: form.fileName })}>Continuar por correo</a>
                  <a className="card-link" href={getQuoteWhatsAppHref({ service: selectedService?.label, details: form.details.trim(), width: form.width.trim(), height: form.height.trim(), fileName: form.fileName })} rel="noreferrer" target="_blank">Continuar por WhatsApp</a>
                  <a className="card-link" href={publicRoutes.carrito}>Revisar borrador en mi carrito</a>
                </>
              }
              className="content-card quote-success-panel"
              description="El resumen está guardado en este navegador. Se abrirá la aplicación que elijas con el mensaje preparado; revisa el contenido y confirma el envío allí."
              label="Borrador local"
              title="Elige cómo quieres continuar."
            />
          ) : (
            <article className="content-card hover-lift" data-animate="panel" data-cursor="interactive" tabIndex={0}>
              <SectionHeader eyebrow="Siguiente paso" title="Qué falta para recibir una propuesta." />
              <ul className="hint-list">
                <li>Selecciona el servicio que mejor encaje con tu proyecto.</li>
                <li>Resume medidas, soporte y necesidades especiales en un borrador local.</li>
                <li>Adjuntar una referencia visual acelera la lectura del proyecto.</li>
                <li>Continúa por correo o WhatsApp y confirma tú el envío en la aplicación elegida.</li>
              </ul>
            </article>
          )}
        </div>
      </div>
    </PageShell>
  )
}

export default SolicitarPresupuesto
