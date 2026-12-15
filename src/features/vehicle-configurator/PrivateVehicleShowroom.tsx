import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { parseReviewEntries, reviewExport, reviewStorageKey, type ReviewEntries, type VisualDecision } from './vehicleReviewState'
import './privateVehicleShowroom.css'

const titles = ['Fourclima', 'Klimakvi', 'Siangas', 'Tecnifrio', 'Reparacions i Serveis', 'Fills Rocha López', 'Granados', 'Tres Llunes', 'Instal·lacions Manel', 'Fast Gas', 'TecniLlaves', 'Satinox']
const asset = (index: number, size: 'desktop' | 'mobile' | 'thumb') => `/__private-review/vehicle-${String(index + 1).padStart(2, '0')}-${size}.webp`
const referenceCount = (index: number) => [7, 9].includes(index) ? 1 : 2
const reference = (index: number, number: number) => `/__private-review/vehicle-${String(index + 1).padStart(2, '0')}-reference-${number}.webp`

export function PrivateVehicleShowroom() {
  const [selected, setSelected] = useState(0)
  const [previous, setPrevious] = useState<number | null>(null)
  const [page, setPage] = useState(0)
  const [readyIndex, setReadyIndex] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [reviews, setReviews] = useState<ReviewEntries>(() => {
    try { return parseReviewEntries(localStorage.getItem(reviewStorageKey)) } catch { return {} }
  })
  const [storageAvailable, setStorageAvailable] = useState(true)
  const reviewId = `vehicle-${String(selected + 1).padStart(2, '0')}`
  const review = reviews[reviewId] ?? { visual: 'pending', note: '' }
  const updateReview = (change: Partial<typeof review>) => {
    const updated = { ...reviews, [reviewId]: { ...review, ...change } }
    setReviews(updated)
    try { localStorage.setItem(reviewStorageKey, JSON.stringify(updated)); setStorageAvailable(true) }
    catch { setStorageAvailable(false) }
  }
  const exportReviews = () => {
    const blob = new Blob([JSON.stringify(reviewExport(reviews), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'ridaos-phase11b-visual-review.json'
    link.click()
    URL.revokeObjectURL(url)
  }
  const image = useRef<HTMLImageElement>(null)
  const outgoing = useRef<HTMLImageElement>(null)
  useLayoutEffect(() => {
    if (readyIndex !== selected) return
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      if (image.current) gsap.fromTo(image.current, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' })
      if (outgoing.current) gsap.to(outgoing.current, {
        opacity: 0, duration: 0.35, ease: 'power2.out', onComplete: () => setPrevious(null),
      })
    })
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const clearOutgoing = () => { if (reduced.matches) setPrevious(null) }
    reduced.addEventListener('change', clearOutgoing)
    return () => { reduced.removeEventListener('change', clearOutgoing); media.revert() }
  }, [selected, readyIndex])
  const select = (index: number) => {
    if (index === selected) return
    setFailed(false)
    setReadyIndex(null)
    setPrevious(selected)
    setSelected(index)
    setPage(Math.floor(index / 4))
    for (const adjacent of [(index + 1) % titles.length, (index + titles.length - 1) % titles.length]) {
      const preload = new Image()
      preload.src = asset(adjacent, 'mobile')
    }
  }
  return (
    <section className="private-vehicle-showroom content-section" aria-labelledby="private-showroom-title">
      <p className="home-services__eyebrow">Revisión local · derechos pendientes</p>
      <h2 id="private-showroom-title">Showroom automotriz</h2>
      <p>Referencias generadas. Verifica los datos ocultos y la fidelidad del diseño antes de aprobar cualquier publicación.</p>
      <figure className="private-vehicle-showroom__stage">
        {previous !== null && <img alt="" aria-hidden="true" className="private-vehicle-showroom__outgoing" ref={outgoing} src={asset(previous, 'mobile')} width="960" height="540" />}
        <picture key={`${selected}-${attempt}`} style={{ visibility: readyIndex === selected ? 'visible' : 'hidden' }}>
          <source media="(max-width: 700px)" srcSet={asset(selected, 'mobile')} />
          <img ref={image} alt={`Referencia visual de ${titles[selected]}`} src={asset(selected, 'desktop')} width="1600" height="900" decoding="async"
            onLoad={() => {
              setFailed(false)
              setReadyIndex(selected)
              if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPrevious(null)
            }}
            onError={() => { setFailed(true); setPrevious(null) }} />
        </picture>
        {failed && <p role="status">No se pudo cargar la referencia. <button type="button" onClick={() => { setFailed(false); setAttempt(value => value + 1) }}>Reintentar</button></p>}
        <figcaption aria-live="polite">{titles[selected]} · {selected + 1} de {titles.length}</figcaption>
      </figure>
      <details className="private-vehicle-showroom__references">
        <summary>Comparar con las referencias del diseño</summary>
        <p>Estas referencias pueden contener datos de terceros. Úsalas solo para revisión local.</p>
        <div className="private-vehicle-showroom__choices">
          {Array.from({ length: referenceCount(selected) }, (_, index) => <figure key={index}>
            <img src={reference(selected, index + 1)} alt={`Referencia ${index + 1} de ${titles[selected]}`} loading="lazy" decoding="async" />
            <figcaption>Referencia {index + 1}</figcaption>
          </figure>)}
        </div>
      </details>
      <fieldset className="private-vehicle-showroom__review">
        <legend>Revisión visual de {titles[selected]}</legend>
        <label>Resultado visual
          <select value={review.visual} onChange={event => updateReview({ visual: event.target.value as VisualDecision })}>
            <option value="pending">Pendiente</option>
            <option value="accept">Aceptable visualmente</option>
            <option value="revise">Necesita corrección</option>
            <option value="reject">Rechazado</option>
          </select>
        </label>
        <label>Observaciones locales
          <textarea maxLength={1000} value={review.note} onChange={event => updateReview({ note: event.target.value })} />
        </label>
        <p>La valoración visual no concede derechos de publicación. {storageAvailable ? 'Los cambios se guardan en este navegador.' : 'El almacenamiento local no está disponible. Exporta antes de salir.'}</p>
        <button type="button" onClick={exportReviews}>Exportar revisión JSON</button>
      </fieldset>
      <div className="private-vehicle-showroom__choices" aria-label="Elegir referencia automotriz">
        {titles.slice(page * 4, page * 4 + 4).map((title, offset) => { const index = page * 4 + offset; return <button key={title} type="button" aria-pressed={selected === index} onClick={() => select(index)}>
          <img src={asset(index, 'thumb')} width="480" height="270" alt="" loading="lazy" />{title}
        </button> })}
      </div>
      <nav aria-label="Páginas del showroom" className="private-vehicle-showroom__pages">
        <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Anterior</button>
        <span aria-live="polite">Página {page + 1} de 3</span>
        <button type="button" disabled={page === 2} onClick={() => setPage(page + 1)}>Siguiente</button>
      </nav>
      <details className="private-vehicle-showroom__references">
        <summary>Referencias históricas · revisión privada</summary>
        <p>Recortes con máscaras locales para comparar diseños. Revisa privacidad y derechos antes de cualquier uso externo.</p>
        {[['04', 'Tecnifrio'], ['06', 'TecnicAR'], ['17', 'Klimakvi']].map(([pair, title]) =>
          <section key={pair} aria-label={title}>
            <h3>{title}</h3>
            <div className="private-vehicle-showroom__historical">
              {['lateral', 'trasera'].map(view => <figure key={view}>
                <img src={`/__private-review/pair-${pair}-${view}.webp`} alt={`${title}, vista ${view} con máscaras`} loading="lazy" decoding="async" />
                <figcaption>{view}</figcaption>
              </figure>)}
            </div>
          </section>)}
      </details>
    </section>
  )
}
