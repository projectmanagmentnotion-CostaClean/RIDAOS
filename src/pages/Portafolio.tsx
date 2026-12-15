import PageShell from '../components/PageShell'
import SectionHeader from '../components/SectionHeader'
import { publicRoutes } from '../lib/navigation'

/** Projects are published only after the owner has cleared their images and copy. */
function Portafolio() {
  return (
    <PageShell className="premium-page portfolio-page">
      <SectionHeader
        className="premium-hero"
        description="Consulta los proyectos que Ridaos autorice para su publicación."
        eyebrow="Portfolio"
        hero
        title="Proyectos Ridaos."
      />
      <article className="content-card portfolio-empty" aria-labelledby="portfolio-empty-title">
        <h2 id="portfolio-empty-title">Aún no hay proyectos publicados.</h2>
        <p>Estamos preparando una selección de trabajos con autorización para mostrar sus imágenes. Puedes consultar los servicios disponibles o plantearnos tu proyecto.</p>
        <div className="portfolio-empty__actions">
          <a className="action-button action-link-button" href={publicRoutes.catalogo}>Ver catálogo</a>
          <a className="card-link" href={publicRoutes.presupuesto}>Solicitar presupuesto</a>
        </div>
      </article>
    </PageShell>
  )
}

export default Portafolio
