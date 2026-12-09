import { useState } from 'react'
import { businessContact, getQuoteMailtoHref, getQuoteWhatsAppHref } from '../config/businessContact.mjs'
import { getQuoteHref, publicRoutes } from '../lib/navigation'
import { usePublicationPolicy } from '../config/publicationContext'
import { isPublicationRouteAllowed } from '../config/publicationPolicy.mjs'
import './Contacto.css'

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
        <p className="eyebrow">Contacto y recogida con cita previa</p>
        <h1>Habla directamente con Ridaos Print.</h1>
        <p>{dtiOnly
          ? 'Para DTI Innuro puedes consultar las condiciones vigentes, revisar un pedido o contactar al equipo por los canales confirmados.'
          : 'Cuéntanos qué necesitas. Rotulación, wrapping, PPF e instalación se revisan por proyecto y se presupuestan antes de confirmar.'}</p>
        <div className="catalog-cta-row">
          {isPublicationRouteAllowed(publicRoutes.dtf, publicationPolicy) ? <a className="action-button action-link-button" href={publicRoutes.dtf}>Configurar DTI Innuro</a> : null}
          {isPublicationRouteAllowed(publicRoutes.ayuda, publicationPolicy) ? <a className="action-button action-button-muted action-link-button" href={publicRoutes.ayuda}>Ayuda DTI</a> : null}
          {quoteAllowed ? <a className="action-button action-button-muted action-link-button" href={getQuoteHref()}>Preparar presupuesto</a> : null}
          {catalogAllowed ? <a className="card-link" href={publicRoutes.catalogo}>Ver catálogo</a> : null}
        </div>
      </div>

      <div className="contact-grid">
        <section aria-labelledby="contact-pickup-title" className="content-card contact-panel">
          <p className="section-label">Atención y recogida</p>
          <h2 id="contact-pickup-title">{businessContact.address}</h2>
          <p>Atención y recogida con cita previa. Horario: {businessContact.hours}. Consulta disponibilidad antes de desplazarte.</p>
          <p>La instalación y el desplazamiento se valoran según cada proyecto.</p>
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
            title={`Mapa de Google para el punto de recogida en ${businessContact.address}`}
          /> : <p className="contact-map-status" role="status">El mapa externo no se carga hasta que marques la opción y pulses el botón.</p>}
        </section>

        <section aria-labelledby="contact-channels-title" className="content-card contact-panel">
          <p className="section-label">Canales confirmados</p>
          <h2 id="contact-channels-title">Elige cómo quieres contactar.</h2>
          <address className="contact-channel-list">
            <a href={`tel:${businessContact.phoneUri}`}>{businessContact.phone}</a>
            <a href={`mailto:${businessContact.email}`}>{businessContact.email}</a>
            <a href={getQuoteWhatsAppHref({ service: dtiOnly ? 'DTI Innuro' : '' })} rel="noreferrer" target="_blank">Abrir WhatsApp</a>
          </address>
          <p>Los enlaces abren tu aplicación de llamadas, correo o WhatsApp. Tú confirmas cualquier mensaje antes de enviarlo.</p>
          {quoteAllowed ? <div className="contact-quote-actions">
            <a className="action-button action-link-button" href={getQuoteHref()}>Preparar presupuesto</a>
            <a className="card-link" href={getQuoteMailtoHref({ service: dtiOnly ? 'DTI Innuro' : '' })}>Escribir por correo</a>
          </div> : null}
          <p className="contact-pending-note" role="note">Diseño gráfico: {businessContact.graphicDesignRate}, con presupuesto y aceptación previa. No se inicia trabajo ni se cobra sin esa aceptación.</p>
        </section>
      </div>

      <section aria-labelledby="contact-reviews-title" className="content-card contact-faq">
        <p className="section-label">Opiniones</p>
        <h2 id="contact-reviews-title">Reseñas auténticas de Google.</h2>
        <p>Consulta las opiniones directamente en la ficha de Ridao’s Print en Google. El contenido de las reseñas permanece en Google.</p>
        <a className="card-link" href={businessContact.googleMapsPlaceUrl} rel="noopener noreferrer" target="_blank">Ver reseñas en Google Maps <span aria-hidden="true">↗</span></a>
      </section>

      <section aria-labelledby="contact-faq-title" className="contact-faq content-card">
        <p className="section-label">Preguntas frecuentes</p>
        <h2 id="contact-faq-title">Antes de desplazarte o enviar una consulta.</h2>
        <details>
          <summary>¿Puedo ir directamente a la dirección?</summary>
          <p>La atención y la recogida se realizan con cita previa. Contacta antes para coordinarlo.</p>
        </details>
        <details>
          <summary>¿Qué horario tiene la atención?</summary>
          <p>El horario indicado es {businessContact.hours}. No se especifican días de apertura; confirma la cita por teléfono o WhatsApp.</p>
        </details>
        <details>
          <summary>¿Cómo solicito un presupuesto?</summary>
          <p>Puedes preparar el alcance en la web o contactar por correo y WhatsApp. Rotulación, wrapping y PPF se presupuestan según el proyecto.</p>
        </details>
        <details>
          <summary>¿Cómo consulto las condiciones de DTI Innuro?</summary>
          <p>En la página de DTI Innuro se muestran precio, ancho, mínimo, preparación, envío y validación de archivos vigentes.</p>
        </details>
      </section>
    </section>
  )
}

export default Contacto
