import { useState } from 'react'
import PageShell from '../components/PageShell'
import SectionHeader from '../components/SectionHeader'
import { portfolioCategories, portfolioProjects } from '../features/portfolio/portfolioProjects'
import { publicRoutes } from '../lib/navigation'
import './portfolioGallery.css'
import { AutomotiveConceptGallery } from '../features/vehicle-configurator/AutomotiveConceptGallery'
import { automotivePreviewEnabled, localOriginalsReviewEnabled } from '../features/vehicle-configurator/automotivePreview'

/** Projects are published only after the owner has cleared their images and copy. */
function Portafolio() {
  const [category, setCategory] = useState<string>('Todas')
  const approved = portfolioProjects.filter(project => project.publicationApproved)
  const visible = approved.filter(project => category === 'Todas' || project.category === category)
  const localReview = import.meta.env.DEV && import.meta.env.VITE_PRIVATE_ASSET_REVIEW === '1' && ['localhost', '127.0.0.1'].includes(window.location.hostname)
  const automotivePreview = automotivePreviewEnabled()
  return (
    <PageShell className="premium-page portfolio-page">
      <SectionHeader
        className="premium-hero"
        description="Consulta los proyectos que Ridaos autorice para su publicación."
        eyebrow="Portfolio"
        hero
        title="Proyectos Ridaos."
      />
      {localReview || localOriginalsReviewEnabled() ? <AutomotiveConceptGallery local /> : automotivePreview ? <AutomotiveConceptGallery /> : approved.length > 0 ? (
        <section className="portfolio-gallery" aria-label="Proyectos publicados">
          <div className="portfolio-filters" aria-label="Filtrar proyectos">
            {['Todas', ...portfolioCategories].map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}
          </div>
          {visible.length ? visible.map(project => (
            <article key={project.id} className="portfolio-project">
              <img src={project.image} alt={project.imageAlt} loading="lazy" decoding="async" />
              <p>{project.category}</p><h2>{project.title}</h2><p>{project.description}</p>
            </article>
          )) : <p>No hay proyectos publicados en esta categoría.</p>}
        </section>
      ) : <article className="content-card portfolio-empty" aria-labelledby="portfolio-empty-title">
        <h2 id="portfolio-empty-title">Aún no hay proyectos publicados.</h2>
        <p>Estamos preparando una selección de trabajos con autorización para mostrar sus imágenes. Puedes consultar los servicios disponibles o plantearnos tu proyecto.</p>
        <div className="portfolio-empty__actions">
          <a className="action-button action-link-button" href={publicRoutes.catalogo}>Ver catálogo</a>
          <a className="card-link" href={publicRoutes.presupuesto}>Solicitar presupuesto</a>
        </div>
      </article>}
    </PageShell>
  )
}

export default Portafolio
