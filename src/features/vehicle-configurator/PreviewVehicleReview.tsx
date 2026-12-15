import { useState } from 'react'
import { parseReviewEntries, previewReviewExport, previewReviewStorageKey, type ReviewEntries, type VisualDecision } from './vehicleReviewState'

const candidates = [
  'Fourclima', 'Klimakvi', 'Siangas', 'Tecnifrio', 'Reparacions i Serveis', 'Fills Rocha López',
  'Granados', 'Tres Llunes', 'Instal·lacions Manel', 'Fast Gas', 'TecniLlaves', 'Satinox',
]

/** Protected Preview only. Assets are supplied to the deployment outside Git. */
export function PreviewVehicleReview() {
  const [selected, setSelected] = useState(0)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [reviews, setReviews] = useState<ReviewEntries>(() => {
    try { return parseReviewEntries(localStorage.getItem(previewReviewStorageKey)) } catch { return {} }
  })
  const [storageAvailable, setStorageAvailable] = useState(true)
  const id = `vehicle-${String(selected + 1).padStart(2, '0')}`
  const review = reviews[id] ?? { visual: 'pending' as const, note: '' }
  const updateReview = (change: Partial<typeof review>) => {
    const next = { ...reviews, [id]: { ...review, ...change } }
    setReviews(next)
    try { localStorage.setItem(previewReviewStorageKey, JSON.stringify(next)); setStorageAvailable(true) }
    catch { setStorageAvailable(false) }
  }
  const exportReviews = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(previewReviewExport(reviews), null, 2)], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'ridaos-phase11b-preview-review.json'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const stem = `/phase11b-review/vehicle-${String(selected + 1).padStart(2, '0')}`
  return (
    <section className="portfolio-gallery" aria-labelledby="vehicle-review-title">
      <h2 id="vehicle-review-title">Revisión privada de diseños automotrices</h2>
      <p>Conceptos corregidos para revisión de privacidad y fidelidad. La autorización de uso está registrada. La aprobación visual individual sigue pendiente.</p>
      <figure>
        {failed ? <p role="status">No se pudo cargar la vista. <button type="button" onClick={() => { setFailed(false); setAttempt(value => value + 1) }}>Reintentar</button></p> :
          <picture key={`${selected}-${attempt}`}>
            <source media="(max-width: 700px)" srcSet={`${stem}-mobile.webp`} />
            <img src={`${stem}-desktop.webp`} alt={`Concepto automotriz ${candidates[selected]}, corrección de privacidad para revisión`} width="1600" height="900" decoding="async" onError={() => setFailed(true)} />
          </picture>}
        <figcaption aria-live="polite">{candidates[selected]} · {selected + 1} de {candidates.length} · revisión visual pendiente</figcaption>
      </figure>
      <div className="portfolio-filters" aria-label="Elegir diseño para revisión">
        {candidates.map((name, index) => <button key={name} type="button" aria-pressed={selected === index}
          onClick={() => { setSelected(index); setFailed(false); setAttempt(0) }}>{name}</button>)}
      </div>
      <fieldset className="private-vehicle-showroom__review">
        <legend>Revisión de {candidates[selected]}</legend>
        <label>Privacidad y fidelidad visual
          <select value={review.visual} onChange={event => updateReview({ visual: event.target.value as VisualDecision })}>
            <option value="pending">Pendiente</option>
            <option value="accept">Aceptar corrección para Preview</option>
            <option value="revise">Solicitar otra corrección</option>
            <option value="reject">Rechazar</option>
          </select>
        </label>
        <label>Observaciones
          <textarea maxLength={1000} value={review.note} onChange={event => updateReview({ note: event.target.value })} />
        </label>
        <p>{storageAvailable ? 'La decisión se guarda en este navegador.' : 'No se pudo guardar en el navegador.'} Exporta la revisión para entregarla al equipo.</p>
        <button type="button" onClick={exportReviews}>Exportar revisión JSON</button>
      </fieldset>
    </section>
  )
}
