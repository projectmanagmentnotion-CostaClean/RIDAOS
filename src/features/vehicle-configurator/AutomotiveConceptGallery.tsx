import { useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import concepts from './automotiveConcepts.json'
import './automotiveConceptGallery.css'

export function AutomotiveConceptGallery({ local = false }: { local?: boolean }) {
  const [selected, setSelected] = useState(0)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [previousId, setPreviousId] = useState<string | null>(null)
  const stage = useRef<HTMLImageElement>(null)
  const outgoing = useRef<HTMLImageElement>(null)
  const available = local ? concepts : concepts.filter(item => item.previewEligible)
  const concept = available[selected]
  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const clearOutgoing = () => { if (reduced.matches) setPreviousId(null) }
    clearOutgoing()
    reduced.addEventListener('change', clearOutgoing)
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const current = stage.current
      if (!current) return
      const reveal = () => {
        gsap.fromTo(current, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' })
        if (outgoing.current) gsap.to(outgoing.current, { opacity: 0, duration: 0.35, ease: 'power2.out', onComplete: () => setPreviousId(null) })
      }
      if (current.complete && current.naturalWidth) reveal()
      else current.addEventListener('load', reveal, { once: true })
      return () => { current.removeEventListener('load', reveal); gsap.killTweensOf([current, outgoing.current].filter(Boolean)) }
    })
    return () => { reduced.removeEventListener('change', clearOutgoing); media.revert() }
  }, [selected, attempt])
  if (!concept) return null
  const loopback = ['localhost', '127.0.0.1'].includes(window.location.hostname)
  const asset = (id: string) => loopback ? `/__private-review-original/${id}` : `/phase11b-originals/${id}`
  const stem = asset(concept.id)
  return <section className="automotive-concepts content-section" aria-labelledby="automotive-concepts-title">
    <p className="home-services__eyebrow">Biblioteca automotriz · conceptos</p>
    <h2 id="automotive-concepts-title">Diseños de rotulación</h2>
      <p>Renders conceptuales de diseño. No representan instalaciones realizadas por RIDAOS ni definen tamaños o coberturas del configurador.</p>
    <figure className="automotive-concepts__stage">
      {previousId && <img className="automotive-concepts__outgoing" ref={outgoing} src={`${asset(previousId)}-mobile.webp`} width="960" height="540" alt="" aria-hidden="true" />}
      {failed ? <p role="status">No se pudo cargar el diseño. <button type="button" onClick={() => { setFailed(false); setAttempt(n => n + 1) }}>Reintentar</button></p> :
        <picture key={`${concept.id}-${attempt}`}><source media="(max-width: 700px)" srcSet={`${stem}-mobile.webp`} />
          <img ref={stage} src={`${stem}-desktop.webp`} srcSet={`${stem}-mobile.webp 960w, ${stem}-desktop.webp 1600w`} sizes="(max-width: 800px) 100vw, 900px"
            width="1600" height="900" decoding="async" alt={`Render conceptual de rotulación ${concept.name}`} onError={() => { setFailed(true); setPreviousId(null) }} />
        </picture>}
      <figcaption aria-live="polite">{concept.name} · concepto de diseño</figcaption>
    </figure>
    <div className="automotive-concepts__choices" aria-label="Elegir diseño conceptual">
      {available.map((item, index) => <button key={item.id} type="button" aria-pressed={index === selected} onClick={() => {
        if (index === selected) return
        setPreviousId(concept.id); setSelected(index); setFailed(false); setAttempt(0)
      }}>{item.name}</button>)}
    </div>
  </section>
}
