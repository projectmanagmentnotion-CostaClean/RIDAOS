import CommercialNotice from '../components/CommercialNotice'
import PageShell from '../components/PageShell'
import SectionHeader from '../components/SectionHeader'
import TrustGrid from '../components/TrustGrid'
import { DTI_INNURO_ADAPTATION_HOURLY_RATE, DTI_INNURO_PRICE_PER_METER, calculateDtiAdaptationRate } from '../config/pricing/dtiInnuroPricing.mjs'
import './DtiLegalCandidate.css'

const currency = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })
const adaptationWithVat = currency.format(calculateDtiAdaptationRate(1).total)

function DtiLegalCandidate() {
  return (
    <PageShell className="premium-page legal-page legal-draft">
      <SectionHeader
        className="premium-hero legal-hero"
        description="Condiciones y avisos legales de DTI Innuro preparados para revisión del titular y su asesoría antes de cualquier publicación."
        eyebrow="Legal · revisión QA"
        hero
        title="Información legal candidata para DTI Innuro."
      />

      <section className="legal-draft__notice" aria-labelledby="legal-draft-status-title" role="note">
        <p className="legal-draft__eyebrow">ESTADO DEL DOCUMENTO</p>
        <h2 id="legal-draft-status-title">Borrador interno · no es una versión contractual final</h2>
        <p>
          Esta página de Preview sirve para revisar contenido y flujo. Faltan la aprobación legal documentada,
          la verificación runtime de cookies, la confirmación de los medios de pago de lanzamiento y la validación
          de la identidad y el canal de contacto legal. No continúes con un pedido real desde este entorno.
        </p>
      </section>

      <section className="legal-draft__section" aria-label="identity">
        <SectionHeader eyebrow="01 · Aviso legal" title="Titular y contacto" />
        <div className="legal-draft__panel">
          <dl className="legal-draft__facts">
            <div><dt>Nombre comercial</dt><dd>Ridaos Print BCN</dd></div>
            <div><dt>Titular legal</dt><dd>Identificación pendiente de incorporación autorizada.</dd></div>
            <div><dt>Domicilio legal y punto de recogida</dt><dd>Carrer d’Aragó 423, Barcelona, España.</dd></div>
            <div><dt>Correo comercial y de privacidad</dt><dd><a href="mailto:tiendaridaosprint@gmail.com">tiendaridaosprint@gmail.com</a></dd></div>
            <div><dt>NIF y datos registrales</dt><dd>Pendientes de completar mediante autorización segura antes de publicar.</dd></div>
          </dl>
          <p className="legal-draft__caveat">Comprobar que estos datos corresponden al prestador que contrata y que el domicilio mostrado es el que debe constar legalmente.</p>
        </div>
      </section>

      <section className="legal-draft__section" aria-label="privacy">
        <SectionHeader eyebrow="02 · Privacidad" title="Datos tratados para cada paso del pedido" />
        <div className="legal-draft__grid">
          <article className="legal-draft__panel">
            <h3>Finalidades y bases propuestas</h3>
            <ul>
              <li>Crear y gestionar el pedido, preparar la entrega y responder consultas: ejecución del contrato o medidas solicitadas antes de contratar.</li>
              <li>Gestionar pagos y obligaciones contables: ejecución del contrato y obligaciones legales aplicables.</li>
              <li>Revisar el archivo, preparar una adaptación solicitada y tramitar su presupuesto: pasos precontractuales y ejecución del servicio cuando se apruebe.</li>
              <li>Seguridad y prevención de abuso: interés legítimo sujeto a necesidad, ponderación y salvaguardas.</li>
              <li>Mensajes promocionales: solo con una preferencia comercial independiente y válida; la captura está desactivada en QA hasta acreditar el aviso aprobado.</li>
            </ul>
          </article>
          <article className="legal-draft__panel">
            <h3>Categorías y destinatarios</h3>
            <p>Identidad y contacto, dirección de entrega, pedido y metraje, archivo de arte, adaptación solicitada, estado de pago, comunicaciones y registros técnicos mínimos.</p>
            <p>La arquitectura contempla Supabase para datos/archivos, Stripe para pagos, Vercel para alojamiento/Preview y Brevo para notificaciones transaccionales solo tras superar los controles contractuales. No se ha certificado aquí la configuración de Production.</p>
          </article>
          <article className="legal-draft__panel">
            <h3>Conservación y derechos</h3>
            <p>Los plazos concretos no se publican hasta que la matriz aprobada tenga evidencia documentada y se contraste con obligaciones fiscales, reclamaciones, backups y proveedores.</p>
            <p>El canal para ejercer acceso, rectificación, supresión, limitación, oposición, portabilidad o retirar consentimiento es <a href="mailto:tiendaridaosprint@gmail.com">tiendaridaosprint@gmail.com</a>. También se puede reclamar ante la AEPD.</p>
          </article>
          <article className="legal-draft__panel">
            <h3>Proveedores y transferencias</h3>
            <p>La asesoría debe confirmar responsable/encargados, versión y evidencia del DPA, subencargados, accesos, ubicaciones, transferencias y retención. El titular declara aprobada la matriz, pero su evidencia contractual no está incorporada en este expediente de publicación.</p>
            <p>El correo de contacto actual usa Gmail gratuito de consumidor. No se trata como un servicio cubierto por un DPA empresarial de Google.</p>
          </article>
        </div>
      </section>

      <section className="legal-draft__section" aria-label="cookies">
        <SectionHeader eyebrow="03 · Cookies y almacenamiento" title="Inventario pendiente de verificar en navegador" />
        <div className="legal-draft__panel">
          <ul>
            <li>El código usa almacenamiento local para el carrito y almacenamiento de sesión para pasos del pedido, acceso temporal y recuperación de archivos.</li>
            <li>La revisión estática no encontró escrituras explícitas a <code>document.cookie</code> ni etiquetas de analítica o píxeles en los archivos revisados.</li>
            <li>Stripe.js se carga condicionalmente en el pago y Vercel Authentication puede usar cookies en Preview. Sus cookies, duración, atributos y comportamiento runtime no se han inventariado aquí.</li>
            <li>No cargar tecnologías no esenciales hasta validar finalidades y consentimiento. Si se usan, aceptar y rechazar deben estar claramente disponibles antes de instalarlas y con visibilidad equivalente.</li>
          </ul>
          <p className="legal-draft__caveat">Esta observación de código no demuestra qué se almacena en Local, Preview o Production. La política final depende de pruebas runtime por entorno y de la revisión legal.</p>
        </div>
      </section>

      <section className="legal-draft__section" aria-label="terms">
        <SectionHeader eyebrow="04 · Condiciones comerciales" title="DTI Innuro por metro" />
        <div className="legal-draft__grid">
          <article className="legal-draft__panel">
            <h3>Producto y precio</h3>
            <p>DTI Innuro es el producto real. DTF se utiliza como término de búsqueda. El pedido mínimo es 1 m, con 55 cm de ancho útil.</p>
            <p className="legal-draft__price">{currency.format(DTI_INNURO_PRICE_PER_METER)} / m <span>IVA incluido</span></p>
          </article>
          <article className="legal-draft__panel">
            <h3>Entrega y preparación</h3>
            <ul>
              <li>Envío peninsular: {currency.format(5)} IVA incluido.</li>
              <li>Recogida gratuita en Ridaos Print BCN, Carrer d'Aragó 423, Barcelona.</li>
              <li>Hasta 5 m: 48 horas laborables; más de 5 y hasta 10 m: 3 días laborables; más de 10 m: plazo bajo consulta.</li>
              <li>Corte 18:30 Europe/Madrid. El transporte se suma a la preparación y no forma parte del plazo de despacho.</li>
            </ul>
          </article>
          <article className="legal-draft__panel">
            <h3>Archivo y adaptación</h3>
            <p>PNG y PDF pasan a producción solo después de validación técnica. AI, PSD, SVG y CDR requieren revisión manual. La aceptación del cliente no equivale a aprobación técnica.</p>
            <p>Adaptación profesional: {currency.format(DTI_INNURO_ADAPTATION_HOURLY_RATE)} / hora + IVA ({adaptationWithVat} IVA incluido). El presupuesto debe aprobarse antes del pago.</p>
          </article>
          <article className="legal-draft__panel">
            <h3>Pago, desistimiento e incidencias</h3>
            <p>Este Preview opera con Stripe TEST y no cobra importes reales. Los medios de pago de lanzamiento están pendientes de confirmación.</p>
            <p>No se aplica una exclusión automática del desistimiento: la excepción para bienes hechos a medida debe analizarse para el pedido concreto. Se mantienen los derechos legales de conformidad e incidencias aplicables.</p>
          </article>
        </div>
      </section>

      <section className="legal-draft__section" aria-label="reference">
        <SectionHeader eyebrow="05 · Referencias" title="Fuentes y decisiones pendientes" />
        <div className="legal-draft__panel legal-draft__sources">
          <p>Este borrador usa como referencia la <a href="https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758" rel="noreferrer" target="_blank">LSSI en el BOE</a>, el <a href="https://www.boe.es/buscar/act.php?id=BOE-A-2007-20555" rel="noreferrer" target="_blank">texto refundido de consumidores</a>, la <a href="https://www.aepd.es/guias/guia-cookies.pdf" rel="noreferrer" target="_blank">guía de cookies de la AEPD</a> y el <a href="https://eur-lex.europa.eu/eli/reg/2016/679/oj" rel="noreferrer" target="_blank">RGPD</a>.</p>
          <p>La aprobación legal documentada, NIF, excepciones de desistimiento, periodos exactos de conservación, inventario runtime de cookies, DPA y condiciones de pagos reales requieren completar y aprobar el expediente antes de publicar.</p>
        </div>
      </section>

      <section className="legal-draft__section legal-draft__existing" aria-label="Información comercial adicional">
        <SectionHeader eyebrow="Información de compra" title="Condiciones visibles antes de confirmar" />
        <TrustGrid />
        <CommercialNotice />
      </section>
    </PageShell>
  )
}

export default DtiLegalCandidate
