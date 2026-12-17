import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { getQuoteHref } from '../../lib/navigation'
import { handleSectionAnchor } from '../../lib/sectionAnchors.mjs'
import concepts from './automotiveConcepts.json'
import './automotiveCinematicHero.css'

const lights = [
  '18, 123, 221', '232, 174, 42', '21, 156, 205', '36, 177, 205',
  '232, 87, 47', '63, 154, 218', '224, 85, 67', '130, 91, 194',
  '40, 154, 137', '222, 125, 43', '71, 133, 201', '170, 143, 102',
]
const wrap = (value: number, length: number) => ((value % length) + length) % length
const motionQuery = '(prefers-reduced-motion: reduce)'

/** A continuous position drives a single visible vehicle through the stage. */
export function AutomotiveCinematicHero({ title, description, eyebrow }: { title: string; description: string; eyebrow: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const slots = useRef<Array<HTMLDivElement | null>>([])
  const position = useRef({ value: 0 })
  const destination = useRef(0)
  const tween = useRef<gsap.core.Tween | null>(null)
  const lightTween = useRef<gsap.core.Tween | null>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const [selected, setSelected] = useState(0)

  const draw = useCallback(() => {
    const root = stage.current
    if (!root) return
    const width = root.clientWidth
    const nearest = Math.round(position.current.value)
    const first = nearest - 2
    for (let logical = first; logical < first + 5; logical++) {
      const slot = slots.current[wrap(logical, 5)]
      if (!slot) continue
      const delta = logical - position.current.value
      const distance = Math.abs(delta)
      const item = concepts[wrap(logical, concepts.length)]
      const img = slot.querySelector('img')!
      if (distance < 1.85 && img.dataset.id !== item.id) {
        const local = ['localhost', '127.0.0.1'].includes(window.location.hostname)
        const stem = `${local ? '/__private-review-original/' : '/phase11b-originals/'}${item.id}`
        img.dataset.id = item.id
        img.src = `${stem}-mobile.webp`
        img.sizes = '(max-width: 700px) 88vw, 70vw'
        img.srcset = `${stem}-mobile.webp 960w, ${stem}-desktop.webp 1600w`
      }
      const active = logical === nearest
      const vehicleWidth = slot.clientWidth
      const travel = (width + vehicleWidth * .78) / 2 + 12
      slot.dataset.active = String(active)
      gsap.set(slot, {
        xPercent: -50, x: delta * travel * 2, yPercent: -50,
        scale: 1, opacity: 1, filter: 'none',
        zIndex: 10, visibility: active ? 'visible' : 'hidden',
      })
    }
  }, [])

  const move = useCallback((direction: number) => {
    destination.current += direction
    const next = wrap(destination.current, concepts.length)
    setSelected(next)
    tween.current?.kill()
    lightTween.current?.kill()
    const root = stage.current
    if (window.matchMedia(motionQuery).matches) {
      position.current.value = destination.current
      if (root) gsap.set(root, { '--car-light': lights[next] })
      draw()
      return
    }
    if (root) lightTween.current = gsap.to(root, { '--car-light': lights[next], duration: .75, ease: 'power2.inOut' })
    tween.current = gsap.to(position.current, {
      value: destination.current, duration: Math.min(1.1, .72 * Math.max(1, Math.abs(destination.current - position.current.value) * .65)),
      ease: 'power2.inOut', onUpdate: draw, onComplete: draw,
    })
  }, [draw])

  const selectDesign = (index: number) => {
    const current = wrap(destination.current, concepts.length)
    const forward = wrap(index - current, concepts.length)
    if (forward) move(forward <= concepts.length / 2 ? forward : forward - concepts.length)
  }

  useLayoutEffect(() => {
    const hero = stage.current?.parentElement
    const syncViewport = () => {
      hero?.style.setProperty('--auto-viewport-width', `${document.documentElement.clientWidth}px`)
      draw()
    }
    syncViewport()
    window.addEventListener('resize', syncViewport)
    draw()
    const root = stage.current
    const mountedSlots = [...slots.current]
    const observer = new ResizeObserver(draw)
    if (root) observer.observe(root)
    const media = window.matchMedia(motionQuery)
    const onMotionChange = () => {
      if (!media.matches) return
      tween.current?.kill(); lightTween.current?.kill()
      position.current.value = destination.current
      if (root) gsap.set(root, { '--car-light': lights[wrap(destination.current, concepts.length)] })
      draw()
    }
    media.addEventListener('change', onMotionChange)
    return () => {
      window.removeEventListener('resize', syncViewport)
      observer.disconnect(); media.removeEventListener('change', onMotionChange)
      tween.current?.kill(); lightTween.current?.kill()
      mountedSlots.forEach(slot => { if (slot) gsap.killTweensOf(slot) })
    }
  }, [draw])

  return <section className="automotive-hero" data-automotive-carousel aria-roledescription="carrusel" aria-label="Rotulación de furgonetas"
    onKeyDown={event => {
      if ((event.target as HTMLElement).closest('[data-carousel-prev], [data-carousel-next]') && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1)
      }
    }}>
    <div className="automotive-hero__stage" ref={stage} data-carousel-stage
      onPointerDown={event => { if (event.pointerType === 'touch' || event.pointerType === 'pen') pointer.current = { x: event.clientX, y: event.clientY } }}
      onPointerUp={event => {
        const start = pointer.current; pointer.current = null
        if (!start) return
        const dx = event.clientX - start.x
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(event.clientY - start.y)) move(dx < 0 ? 1 : -1)
      }} onPointerCancel={() => { pointer.current = null }}>
      <picture className="automotive-scene" aria-hidden="true">
        <source media="(max-width: 700px)" srcSet="/assets/editorial/vehicles/automotive-studio-depth-portrait-720.webp" />
        <img src="/assets/editorial/vehicles/automotive-studio-depth-1024.webp" srcSet="/assets/editorial/vehicles/automotive-studio-depth-1024.webp 1024w, /assets/editorial/vehicles/automotive-studio-depth-1920.webp 1920w" sizes="100vw" alt="" decoding="async" />
      </picture>
      <div className="automotive-hero__ambient" aria-hidden="true" />
      <header className="automotive-hero__intro">
        <p className="home-services__eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      {Array.from({ length: 5 }, (_, i) => <div key={i} ref={node => { slots.current[i] = node }} className="automotive-hero__vehicle" data-carousel-vehicle aria-hidden="true">
        <span className="automotive-hero__shadow" /><img alt="" decoding="async" draggable={false} width="1600" height="900" />
      </div>)}
      <span className="automotive-hero__index" aria-hidden="true">{String(selected + 1).padStart(2, '0')} / {String(concepts.length).padStart(2, '0')}</span>
      <div className="automotive-hero__controls">
        <button type="button" data-carousel-prev onClick={() => move(-1)}><span aria-hidden="true">←</span><span className="sr-only">Diseño anterior</span></button>
        <button type="button" data-carousel-next onClick={() => move(1)}><span aria-hidden="true">→</span><span className="sr-only">Diseño siguiente</span></button>
        <select className="automotive-hero__mobile-select" aria-label="Elegir diseño" value={selected} onChange={event => selectDesign(Number(event.target.value))}>
          {concepts.map((item, index) => <option key={item.id} value={index}>{item.name}</option>)}
        </select>
      </div>
    <div className="automotive-hero__bar">
      <div><p className="home-services__eyebrow">Estudio de rotulación · renders conceptuales</p>
        <h2 data-carousel-title aria-live="polite" aria-atomic="true">{concepts[selected].name}</h2>
        <p>Define el vehículo y la cobertura para preparar tu propuesta.</p></div>
      <div className="automotive-hero__actions">
        <a className="action-button action-link-button" href={getQuoteHref('rotulacion')}>Solicitar presupuesto</a>
        <a className="card-link" href="#vehicle-configurator-title" onClick={event => handleSectionAnchor(event, '#vehicle-configurator-title', document, window.matchMedia(motionQuery).matches)}>Abrir configurador</a>
      </div>
    </div>
    </div>
  </section>
}
