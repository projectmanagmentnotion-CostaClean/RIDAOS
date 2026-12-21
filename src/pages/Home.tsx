import PageShell from '../components/PageShell'
import HomeServicesSection from '../features/home/HomeServicesSection'
import HeroSection from '../sections/home/HeroSection'
import { getPublicCtaHref } from '../lib/navigation'
import { homeProcessContent } from '../content/homeContent'
import { useCmsPreviewDocument } from '../features/cms-preview'
import { resolveHomeProcessPreview } from '../sections/home/resolveHomeProcessPreview.mjs'

const steps = [
  { number: '01', title: 'Elige una línea', copy: 'Productos configurables y proyectos a medida tienen rutas distintas.' },
  { number: '02', title: 'Cuéntanos qué necesitas', copy: 'Define el producto, la idea o el soporte con el nivel de detalle que ya tengas.' },
  { number: '03', title: 'Revisa el siguiente paso', copy: 'Compra directa cuando el producto lo permite; propuesta cuando el alcance requiere valoración.' },
]

function Home() {
  const previewProcess = useCmsPreviewDocument(
    'src/content/homeContent.ts',
    homeProcessContent,
    (document: { homeProcessContent?: typeof homeProcessContent }) => document.homeProcessContent,
  )
  const processContent = resolveHomeProcessPreview(homeProcessContent, previewProcess)

  return (
    <PageShell className="hero-page premium-page home-page home-commerce-page">
      <HeroSection />
      <HomeServicesSection />
      <section aria-labelledby="home-path-title" className="home-path content-section">
        <div aria-labelledby="home-path-title" className="home-path__heading" data-zone="HOME_PROCESS">
          <p className="home-services__eyebrow">{processContent.eyebrow}</p>
          <h2 id="home-path-title">{processContent.title}</h2>
        </div>
        <ol className="home-path__steps">
          {steps.map((step) => (
            <li className="cinema-card" key={step.number}>
              <span>{step.number}</span>
              <h3>{step.title}</h3>
              <p>{step.copy}</p>
            </li>
          ))}
        </ol>
        <a className="cinema-button cinema-button--quiet" href={getPublicCtaHref('presupuesto')}>Hablar de un proyecto <span aria-hidden="true">↗</span></a>
      </section>
    </PageShell>
  )
}

export default Home
