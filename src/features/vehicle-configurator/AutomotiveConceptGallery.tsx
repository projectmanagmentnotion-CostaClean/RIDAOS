import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import concepts from './automotiveConcepts.json'
import './automotiveConceptGallery.css'

export function AutomotiveConceptGallery({ local = false }: { local?: boolean }) {
  const [selected, setSelected] = useState(0)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const stage = useRef<HTMLImageElement>(null)
  const available = local ? concepts : concepts.filter(item => item.previewEligible)
  const concept = available[selected]
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      if (stage.current) gsap.fromTo(stage.current, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' })
    })
    return () => media.revert()
  }, [selected, attempt])
  if (!concept) return null
  const loopback = ['localhost', '127.0.0.1'].includes(window.location.hostname)
  const stem = loopback ? `/__private-review-original/${concept.id}` : `/phase11b-originals/${concept.id}`
  return <section className="automotive-concepts content-section" aria-labelledby="automotive-concepts-title">
    <p className="home-services__eyebrow">Biblioteca automotriz · conceptos</p>
    <h2 id="automotive-concepts-title">Diseños de rotulación</h2>
      <p>Renders conceptuales de diseño. No representan instalaciones realizadas por RIDAOS ni definen tamaños o coberturas del configurador.</p>
    <figure className="automotive-concepts__stage">
      {failed ? <p role="status">No se pudo cargar el diseño. <button type="button" onClick={() => { setFailed(false); setAttempt(n => n + 1) }}>Reintentar</button></p> :
        <picture key={`${concept.id}-${attempt}`}><source media="(max-width: 700px)" srcSet={`${stem}-mobile.webp`} />
          <img ref={stage} src={`${stem}-desktop.webp`} srcSet={`${stem}-mobile.webp 960w, ${stem}-desktop.webp 1600w`} sizes="(max-width: 800px) 100vw, 900px"
            width="1600" height="900" decoding="async" alt={`Render conceptual de rotulación ${concept.name}`} onError={() => setFailed(true)} />
        </picture>}
      <figcaption aria-live="polite">{concept.name} · concepto de diseño</figcaption>
    </figure>
    <div className="automotive-concepts__choices" aria-label="Elegir diseño conceptual">
      {available.map((item, index) => <button key={item.id} type="button" aria-pressed={index === selected} onClick={() => { setSelected(index); setFailed(false); setAttempt(0) }}>{item.name}</button>)}
    </div>
  </section>
}
