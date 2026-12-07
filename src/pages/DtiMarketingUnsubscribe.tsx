import { useEffect, useState } from 'react'
import { callDtiFunction, dtiBackendConfigured } from '../features/dtf/dtiCheckout'
import { publicRoutes } from '../lib/navigation'

export default function DtiMarketingUnsubscribe() {
  const [token, setToken] = useState(() => {
    if (typeof window === 'undefined') return ''
    return new URLSearchParams(window.location.hash.split('?')[1] ?? '').get('token') ?? ''
  })
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const safeHash = publicRoutes.marketingUnsubscribe
    if (window.location.hash.includes('?')) window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${safeHash}`)
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    robots?.setAttribute('content', 'noindex,nofollow')
    const referrer = document.querySelector<HTMLMetaElement>('meta[name="referrer"]') ?? document.createElement('meta')
    referrer.name = 'referrer'
    referrer.content = 'no-referrer'
    if (!referrer.isConnected) document.head.append(referrer)
  }, [])

  const submitUnsubscribe = async () => {
    if (!token || !dtiBackendConfigured()) {
      setStatus('El enlace no es válido o la gestión de preferencias todavía no está disponible.')
      return
    }
    setLoading(true)
    setStatus('')
    try {
      await callDtiFunction('dti-marketing', { action: 'unsubscribe', token, confirmed: true })
      setToken('')
      setStatus('La solicitud de baja quedó registrada. No recibirás nuevas comunicaciones comerciales de Ridaos Print.')
    } catch {
      setStatus('No se pudo completar la baja en este momento. Inténtalo de nuevo más tarde o contacta con Ridaos Print.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page dti-marketing-unsubscribe" aria-labelledby="marketing-unsubscribe-title">
      <section className="content-card" aria-live="polite">
        <p className="section-label">Preferencias de correo</p>
        <h1 id="marketing-unsubscribe-title">Gestionar la baja</h1>
        <p>La baja requiere una confirmación expresa. Los avisos operativos de un pedido, si fueran necesarios, se gestionan por separado.</p>
        {token ? <button className="action-button" disabled={loading} onClick={() => void submitUnsubscribe()} type="button">
          {loading ? 'Procesando…' : 'Confirmar baja de comunicaciones comerciales'}
        </button> : <p className="inline-notice">Este enlace ya se ha usado o no es válido.</p>}
        {status ? <p className="inline-notice" role="status">{status}</p> : null}
        <a className="card-link" href={publicRoutes.dtf}>Volver a DTI Innuro</a>
      </section>
    </main>
  )
}
