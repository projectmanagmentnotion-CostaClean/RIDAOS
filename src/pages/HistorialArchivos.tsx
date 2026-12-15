import { publicRoutes } from '../lib/navigation'

function HistorialArchivos() {
  return (
    <section className="page account-page">
      <div className="page-hero account-hero">
        <p className="eyebrow">Historial de archivos</p>
        <h1>Archivos asociados al pedido.</h1>
        <p>Consulta los archivos desde el acceso seguro del pedido correspondiente.</p>
      </div>
      <article className="content-card account-notice-card">
        <h2>Consultar un pedido</h2>
        <p>El historial general de archivos aún no está disponible. Abre Mis pedidos para consultar el archivo del pedido vinculado a esta sesión.</p>
        <a className="action-button action-link-button" href={publicRoutes.misPedidos}>Ir a Mis pedidos</a>
      </article>
    </section>
  )
}

export default HistorialArchivos
