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

function IndustrialStage() {
  return <svg className="automotive-scene" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="auto-wall" x2="0" y2="1"><stop stopColor="#10151b"/><stop offset="1" stopColor="#252b30"/></linearGradient>
      <linearGradient id="auto-floor" x2="0" y2="1"><stop stopColor="#30353a"/><stop offset="1" stopColor="#0b0e12"/></linearGradient>
      <radialGradient id="auto-light"><stop stopColor="#dce7f1" stopOpacity=".21"/><stop offset="1" stopColor="#b7c8db" stopOpacity="0"/></radialGradient>
      <linearGradient id="auto-roof" x2="0" y2="1"><stop stopColor="#0d1116"/><stop offset="1" stopColor="#252b30"/></linearGradient>
      <radialGradient id="auto-vignette"><stop offset="0.35" stopColor="#080b10" stopOpacity="0"/><stop offset="1" stopColor="#080b10" stopOpacity=".72"/></radialGradient>
    </defs>
    <path d="M0 0H1200V347H0Z" fill="url(#auto-wall)"/>
    <path d="M0 0H1200L1000 185H200Z" fill="url(#auto-roof)"/>
    <ellipse cx="600" cy="250" rx="490" ry="200" fill="url(#auto-light)"/>
    <g fill="none" stroke="#606971" strokeOpacity=".22" strokeWidth="1">
      {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${i * 150} 0 L${360 + i * 60} 342`}/>)}
      {[70, 120, 166, 207, 246, 281, 312, 339].map(y => <path key={y} d={`M0 ${y}H1200`}/>)}
    </g>
    <g fill="none" stroke="#d5e0e9" strokeWidth="2.5" strokeLinejoin="round" opacity=".29">
      {[0, 1, 2].map(row => Array.from({ length: 7 }, (_, col) => {
        const x = col * (204 - row * 30) - 25 + row * 65
        const y = 8 + row * 49
        const w = 150 - row * 22
        return <path key={`${row}-${col}`} d={`M${x} ${y} l${w * .2} -14 h${w * .6} l${w * .2} 14 l${-w * .2} 14 h${-w * .6}Z`}/>
      }))}
    </g>
    <path d="M0 342H1200V520H0Z" fill="url(#auto-floor)"/>
    <ellipse cx="600" cy="386" rx="420" ry="48" fill="url(#auto-light)"/>
    <g stroke="#77818a" strokeOpacity=".2" fill="none">
      {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${420 + i * 30} 342 L${-300 + i * 150} 520`}/>)}
      {[354, 370, 395, 430, 480].map(y => <path key={y} d={`M0 ${y}H1200`}/>)}
    </g>
    <path d="M0 342H1200" stroke="#a1abb5" strokeOpacity=".26"/>
    <path d="M0 0H1200V520H0Z" fill="url(#auto-vignette)"/>
  </svg>
}

/** A continuous position drives the five recycled slots. Only three are prominent at rest. */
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
    const small = width < 700
    const first = Math.floor(position.current.value) - 2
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
      const prominence = Math.max(0, 1 - distance)
      const fade = distance <= 1 ? 1 : Math.max(0, (1.85 - distance) / .85)
      slot.dataset.active = String(distance < .5)
      gsap.set(slot, {
        xPercent: -50, x: delta * width * (small ? .57 : .49),
        scale: .72 + .28 * prominence, opacity: fade * (.68 + .32 * prominence),
        filter: small ? 'none' : `blur(${(1 - prominence) * 2.4}px)`,
        zIndex: Math.round(10 - distance * 3), visibility: distance < 1.85 ? 'visible' : 'hidden',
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

  useLayoutEffect(() => {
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
    <header className="automotive-hero__intro">
      <p className="home-services__eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
    <div className="automotive-hero__stage" ref={stage} data-carousel-stage
      onPointerDown={event => { if (event.pointerType === 'touch' || event.pointerType === 'pen') pointer.current = { x: event.clientX, y: event.clientY } }}
      onPointerUp={event => {
        const start = pointer.current; pointer.current = null
        if (!start) return
        const dx = event.clientX - start.x
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(event.clientY - start.y)) move(dx < 0 ? 1 : -1)
      }} onPointerCancel={() => { pointer.current = null }}>
      <IndustrialStage />
      <div className="automotive-hero__ambient" aria-hidden="true" />
      <div className="automotive-hero__word" aria-hidden="true">{concepts[selected].name}</div>
      {Array.from({ length: 5 }, (_, i) => <div key={i} ref={node => { slots.current[i] = node }} className="automotive-hero__vehicle" data-carousel-vehicle aria-hidden="true">
        <span className="automotive-hero__shadow" /><img alt="" decoding="async" draggable={false} width="1600" height="900" />
      </div>)}
      <span className="automotive-hero__index" aria-hidden="true">{String(selected + 1).padStart(2, '0')} / {String(concepts.length).padStart(2, '0')}</span>
      <div className="automotive-hero__controls">
        <button type="button" data-carousel-prev aria-label="Diseño anterior" onClick={() => move(-1)}>←</button>
        <button type="button" data-carousel-next aria-label="Diseño siguiente" onClick={() => move(1)}>→</button>
      </div>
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
  </section>
}
