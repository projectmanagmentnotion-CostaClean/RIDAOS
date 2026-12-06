import { useState } from 'react'
import { getQuoteHref, publicRoutes } from '../lib/navigation'
import { usePublicationPolicy } from '../config/publicationContext'
import { isPublicationRouteAllowed } from '../config/publicationPolicy.mjs'
import './Contacto.css'

const pickupAddress = "Carrer d’Aragó 423, 08013 Barcelona"
const googleMapsEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent("Carrer d'Aragó 423, 08013 Barcelona")}&output=embed`

function Contacto() {
  const publicationPolicy = usePublicationPolicy()
  const dtiOnly = publicationPolicy.dtiOnlyMode
  const quoteAllowed = isPublicationRouteAllowed(getQuoteHref(), publicationPolicy)
  const catalogAllowed = isPublicationRouteAllowed(publicRoutes.catalogo, publicationPolicy)
  const [mapConsent, setMapConsent] = useState(false)
  const [mapLoaded, setMapLoaded] = useState(false)

  return (
    <section className="page premium-page contact-page">
      <div className="page-hero premium-hero content-readable">
        <p className="eyebrow">Contacto y recogida</p>
        <h1>Información confirmada para continuar tu pedido.</h1>
        <p>{dtiOnly
          ? 'Consulta la ayuda de DTI Innuro o revisa el estado de un pedido. Los canales directos de teléfono, email y WhatsApp no están verificados en esta versión.'
          : 'La dirección de abajo figura como punto de recogida. No se ha confirmado como tienda de atención sin cita ni hay un canal comercial de envío conectado.'}</p>
        <div className="catalog-cta-row">
          {isPublicationRouteAllowed(publicRoutes.dtf, publicationPolicy) ? <a className="action-button action-link-button" href={publicRoutes.dtf}>Configurar DTI Innuro</a> : null}
          {isPublicationRouteAllowed(publicRoutes.ayuda, publicationPolicy) ? <a className="action-button action-button-muted action-link-button" href={publicRoutes.ayuda}>Ayuda y preguntas frecuentes</a> : null}
          {quoteAllowed ? <a className="action-button action-button-muted action-link-button" href={getQuoteHref()}>Preparar presupuesto</a> : null}
          {catalogAllowed ? <a className="card-link" href={publicRoutes.catalogo}>Ver catálogo</a> : null}
        </div>
      </div>

      <div className="contact-grid">
        <section aria-labelledby="contact-pickup-title" className="content-card contact-panel">
          <p className="section-label">Punto de recogida</p>
          <h2 id="contact-pickup-title">{pickupAddress}</h2>
          <p>Esta dirección está registrada como punto de recogida. No se muestran horarios porque no están confirmados.</p>
          <label className="contact-map-consent">
            <input checked={mapConsent} onChange={(event) => {
              setMapConsent(event.target.checked)
              if (!event.target.checked) setMapLoaded(false)
            }} type="checkbox" />
            <span>Quiero cargar el mapa de Google. Al hacerlo, Google recibirá datos técnicos de conexión de este navegador.</span>
          </label>
          <button className="action-button action-button-muted" disabled={!mapConsent} onClick={() => setMapLoaded(true)} type="button">
            {mapLoaded ? 'Mapa cargado' : 'Cargar mapa de Google'}
          </button>
          {mapLoaded ? <iframe
            className="contact-map-frame"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src={googleMapsEmbedUrl}
            title={`Mapa de Google para el punto de recogida en ${pickupAddress}`}
          /> : <p className="contact-map-status" role="status">El mapa externo no se carga hasta que marques la opción y pulses el botón.</p>}
        </section>

        <section aria-labelledby="contact-form-title" className="content-card contact-panel">
          <p className="section-label">Consulta comercial</p>
          <h2 id="contact-form-title">Formulario pendiente de canal oficial.</h2>
          <p>No hay un email ni un endpoint autorizado conectado para recibir solicitudes. La página de presupuesto permite revisar un borrador local, pero no lo envía.</p>
          {quoteAllowed ? <a className="action-button action-link-button" href={getQuoteHref()}>Abrir borrador de presupuesto</a> : null}
          <p className="contact-pending-note" role="note">No introduzcas datos personales ni adjuntes archivos reales hasta que se confirme el destino de envío.</p>
          <p>WhatsApp, teléfono, reseñas y testimonios no se muestran mientras no exista una fuente autorizada.</p>
        </section>
      </div>

      <section aria-labelledby="contact-faq-title" className="contact-faq content-card">
        <p className="section-label">Preguntas frecuentes</p>
        <h2 id="contact-faq-title">Antes de desplazarte o enviar una consulta.</h2>
        <details>
          <summary>¿La dirección es una tienda abierta al público?</summary>
          <p>Solo está confirmada como punto de recogida. No hay horario de atención presencial verificado.</p>
        </details>
        <details>
          <summary>¿Cómo consulto las condiciones de DTI Innuro?</summary>
          <p>En la página de DTI Innuro se muestran precio, ancho, mínimo, preparación, envío y validación de archivos vigentes.</p>
        </details>
        <details>
          <summary>¿Puedo enviar ahora un presupuesto desde esta web?</summary>
          <p>No. El formulario disponible es una simulación local y no transmite ni conserva la solicitud.</p>
        </details>
      </section>
    </section>
  )
}

export default Contacto
