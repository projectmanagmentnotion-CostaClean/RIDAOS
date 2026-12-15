import { useState } from 'react'

const candidates = [
  'Fourclima', 'Klimakvi', 'Siangas', 'Tecnifrio', 'Reparacions i Serveis', 'Fills Rocha López',
  'Granados', 'Tres Llunes', 'Instal·lacions Manel', 'Fast Gas', 'TecniLlaves', 'Satinox',
]

/** Protected Preview only. Assets are supplied to the deployment outside Git. */
export function PreviewVehicleReview() {
  const [selected, setSelected] = useState(0)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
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
    </section>
  )
}
