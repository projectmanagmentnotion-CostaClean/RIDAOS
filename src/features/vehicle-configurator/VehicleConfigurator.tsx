import { useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import gsap from 'gsap'
import {
  getVehicleQuoteHref,
  getVehicleSelectionFromHash,
  getVehicleSelectionHash,
  getVehicleSelectionSummary,
  getVehicleWhatsAppHref,
  VEHICLE_COMBINATIONS,
  VEHICLE_COVERAGES,
  VEHICLE_SIZES,
  type VehicleCoverage,
  type VehicleSize,
} from './vehicleOptions.mjs'
import { getVehicleConceptGeometry } from './vehicleConcept.mjs'
import { getVehicleVisualAsset } from './vehicleVisualAssets.mjs'
import { getVehicleStudy } from './vehicleStudy.mjs'
import { responsivePilot } from '../../lib/responsivePilot'
import './vehicleConfigurator.css'

const motionQuery = '(prefers-reduced-motion: reduce)'
const subscribeToMotion = (notify: () => void) => {
  const media = window.matchMedia(motionQuery)
  media.addEventListener('change', notify)
  return () => media.removeEventListener('change', notify)
}
const readReducedMotion = () => window.matchMedia(motionQuery).matches

function VanConcept({ combinationId, size, coverage }: { combinationId: string | null; size: VehicleSize | null; coverage: VehicleCoverage | null }) {
  const { rear, wheel, bodyPath, coveragePath } = getVehicleConceptGeometry(size, coverage)
  const svgRef = useRef<SVGSVGElement>(null)
  const previousGeometry = useRef(bodyPath)
  const id = useId()
  const bodyGradient = `${id}-body`
  const windowGradient = `${id}-window`
  const reducedMotion = useSyncExternalStore(subscribeToMotion, readReducedMotion, () => true)
  const visual = getVehicleVisualAsset(combinationId)

  useLayoutEffect(() => {
    const previous = previousGeometry.current
    previousGeometry.current = bodyPath
    if (!svgRef.current || previous === bodyPath) return

    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      if (svgRef.current) gsap.fromTo(svgRef.current, { opacity: 0.55 }, { opacity: 1, duration: 0.3, ease: 'power2.out' })
    })
    return () => media.revert()
  }, [bodyPath])

  return (
    <div className="vehicle-concept" data-coverage={coverage ?? 'none'} data-size={size ?? 'none'}>
      <div aria-hidden="true" className="vehicle-concept__light" />
      {reducedMotion && visual?.kind === 'concept' ? (
        <img alt="" aria-hidden="true" className="vehicle-concept__van" height="290" src={visual.path} width="640" />
      ) : <svg aria-hidden="true" className="vehicle-concept__van" ref={svgRef} viewBox="0 0 640 290">
        <defs>
          <linearGradient id={bodyGradient} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#2c3231" />
            <stop offset="0.55" stopColor="#151a1a" />
            <stop offset="1" stopColor="#0b0e0e" />
          </linearGradient>
          <linearGradient id={windowGradient} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#b4d5d3" stopOpacity="0.42" />
            <stop offset="1" stopColor="#446261" stopOpacity="0.16" />
          </linearGradient>
        </defs>
        <path d={bodyPath} data-vehicle-body="" fill={`url(#${bodyGradient})`} stroke="#9ab4af" strokeOpacity=".56" strokeWidth="2" />
        {coveragePath ? <path className="vehicle-concept__coverage" d={coveragePath} key={`${size ?? 'none'}:${coverage ?? 'none'}`} /> : null}
        <path d="M424 101h-93v93h182l-59-76c-7-11-17-17-30-17Z" fill={`url(#${windowGradient})`} stroke="#83a8a4" strokeOpacity=".52" strokeWidth="1.5" />
        <path d={`M310 101H${rear + 14}v93h${310 - rear - 14}v-93Z`} fill="#202827" stroke="#83a8a4" strokeOpacity=".28" strokeWidth="1.5" />
        <path d={`M310 100v127M${rear + 14} 100v126M521 196h28M${rear - 2} 197h18`} fill="none" stroke="#c5d2ce" strokeOpacity=".42" strokeWidth="2" />
        <path d={`M${rear + 22} 211h${448 - rear}`} fill="none" stroke="#e2ff41" strokeOpacity=".56" strokeWidth="2" />
        <path d={`M${rear - 16} 212h29M528 212h20`} fill="none" stroke="#e2ff41" strokeOpacity=".72" strokeWidth="4" />
        <g data-rear-wheel="">
          <circle cx={wheel} cy="231" r="34" fill="#090b0b" stroke="#8c9995" strokeWidth="3" />
          <circle cx={wheel} cy="231" r="15" fill="#252b29" stroke="#c4d2cc" strokeOpacity=".48" strokeWidth="2" />
        </g>
        <circle cx="463" cy="231" r="34" fill="#090b0b" stroke="#8c9995" strokeWidth="3" />
        <circle cx="463" cy="231" r="15" fill="#252b29" stroke="#c4d2cc" strokeOpacity=".48" strokeWidth="2" />
        <path d={`M${rear - 8} 248h${492 - rear}M${rear + 11} 80h${315 - rear}`} fill="none" stroke="#e2ff41" strokeOpacity=".2" strokeWidth="1" />
      </svg>}
      <div className="vehicle-concept__caption">
        <span>ILUSTRACIÓN CONCEPTUAL</span>
        <strong>{combinationId ? `Talla ${size} · vista conceptual` : 'Elige una combinación'}</strong>
      </div>
    </div>
  )
}

function VehicleVisual({ combinationId, size, coverage, failedPath, onPhotoError }: { combinationId: string | null; size: VehicleSize | null; coverage: VehicleCoverage | null; failedPath: string | null; onPhotoError: (path: string) => void }) {
  const visual = getVehicleVisualAsset(combinationId)
  const study = getVehicleStudy(size, coverage)
  if (visual?.kind !== 'approved' && study && failedPath !== study.image) return (
    <figure className="vehicle-concept vehicle-concept--study">
      <div className="vehicle-concept__study-frame">
      <img alt="" aria-hidden="true" width="1600" height="900" decoding="async" src={study.image}
        srcSet={responsivePilot(study.image)} sizes="(max-width: 800px) 100vw, 48vw" onError={() => onPhotoError(study.image)} />
      <svg aria-hidden="true" className="vehicle-concept__study-mask" viewBox="0 0 1600 900">
        {study.paths.map(path => <path key={path} d={path} />)}
      </svg>
      </div>
      <figcaption className="vehicle-concept__caption">
        <span>ESTUDIO CONCEPTUAL</span>
        <strong>Talla {size} · {coverage}</strong>
      </figcaption>
    </figure>
  )
  if (visual?.kind !== 'approved' || failedPath === visual.path) return <VanConcept combinationId={combinationId} coverage={coverage} size={size} />
  return (
    <figure className="vehicle-concept vehicle-concept--photo">
      <img alt={`Referencia visual aprobada de furgoneta, talla ${size}, cobertura ${coverage}`} decoding="async" onError={() => onPhotoError(visual.path)} src={visual.path} />
    </figure>
  )
}

export function VehicleConfigurator() {
  const initialSelection = getVehicleSelectionFromHash(window.location.hash)
  const [size, setSize] = useState<VehicleSize | null>(initialSelection.size)
  const [coverage, setCoverage] = useState<VehicleCoverage | null>(initialSelection.coverage)
  const [failedPhotoPath, setFailedPhotoPath] = useState<string | null>(null)
  const summary = useMemo(() => getVehicleSelectionSummary(size, coverage), [size, coverage])
  const combinationId = size && coverage ? `${size}-${coverage}` : null
  const visual = getVehicleVisualAsset(combinationId)
  const showingPhoto = visual?.kind === 'approved' && visual.path !== failedPhotoPath
  const quoteHref = getVehicleQuoteHref(size, coverage)
  const whatsAppHref = getVehicleWhatsAppHref(size, coverage)

  const updateSelection = (nextSize: VehicleSize | null, nextCoverage: VehicleCoverage | null) => {
    setSize(nextSize)
    setCoverage(nextCoverage)
    const nextHash = getVehicleSelectionHash(window.location.hash, nextSize, nextCoverage)
    if (window.location.hash !== nextHash) window.history.replaceState(null, '', nextHash)
  }

  return (
    <section aria-labelledby="vehicle-configurator-title" className="vehicle-experience content-section" data-animate="reveal" data-zone="VEHICLE_CONFIGURATOR">
      <header className="vehicle-experience__heading">
        <p className="vehicle-experience__eyebrow">Rotulación de furgonetas · configurador 4 × 4</p>
        <h2 id="vehicle-configurator-title">Elige tamaño y cobertura. Preparamos tu presupuesto.</h2>
        <p>Selecciona una combinación para compartirla con el equipo. El modelo, las medidas y el alcance se confirman antes de producir.</p>
      </header>

      <div className="vehicle-experience__layout">
        <div className="vehicle-experience__visual-panel cinema-card">
          <VehicleVisual combinationId={combinationId} coverage={coverage} failedPath={failedPhotoPath} onPhotoError={setFailedPhotoPath} size={size} />
          <p aria-live="polite" className="vehicle-experience__selection">
            {summary ?? 'Aún no has seleccionado una combinación.'}
          </p>
          <p className="vehicle-experience__asset-note">{showingPhoto ? 'Referencia visual sujeta a la confirmación del modelo y alcance.' : 'Estudio conceptual: no representa un trabajo de RIDAOS. El resaltado solo identifica la selección y no especifica la cobertura final.'}</p>
        </div>

        <div className="vehicle-experience__controls">
          <fieldset className="vehicle-choice-group">
            <legend><span>01</span> Tamaño de vehículo</legend>
            <div className="vehicle-choice-grid vehicle-choice-grid--sizes">
              {VEHICLE_SIZES.map((option) => (
                <label className={`vehicle-choice${size === option ? ' is-selected' : ''}`} key={option}>
                  <input checked={size === option} name="vehicle-size" onChange={() => updateSelection(option, coverage)} type="radio" value={option} />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="vehicle-choice-group">
            <legend><span>02</span> Tipo de rotulación</legend>
            <div className="vehicle-choice-grid vehicle-choice-grid--coverage">
              {VEHICLE_COVERAGES.map((option) => (
                <label className={`vehicle-choice${coverage === option.id ? ' is-selected' : ''}`} key={option.id}>
                  <input checked={coverage === option.id} name="vehicle-coverage" onChange={() => updateSelection(size, option.id)} type="radio" value={option.id} />
                  <span>{option.label}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <p className="vehicle-experience__scope-note">Las categorías y la cobertura final se validan con el modelo y las necesidades de cada vehículo.</p>

          <details className="vehicle-matrix cinema-accordion">
            <summary>Matriz de las 16 combinaciones</summary>
            <div className="vehicle-matrix__axes"><span>Tamaño ↓</span><span>Cobertura →</span></div>
            <div aria-label="Matriz interactiva de 16 combinaciones" className="vehicle-matrix__grid">
              {VEHICLE_COMBINATIONS.map((option) => {
                const selected = size === option.size && coverage === option.coverage
                return (
                  <button
                    aria-label={`Seleccionar tamaño ${option.size}, cobertura ${option.coverageLabel}`}
                    aria-pressed={selected}
                    className={`vehicle-matrix__cell${selected ? ' is-selected' : ''}`}
                    key={option.id}
                    onClick={() => {
                      updateSelection(option.size, option.coverage)
                    }}
                    type="button"
                  >
                    <strong>{option.size}</strong>
                    <span>{option.coverageLabel}</span>
                  </button>
                )
              })}
            </div>
          </details>

          <div className="vehicle-experience__actions">
            {quoteHref ? (
              <a className="cinema-button cinema-button--primary" href={quoteHref}>Solicitar presupuesto <span aria-hidden="true">↗</span></a>
            ) : (
              <button className="cinema-button cinema-button--primary" disabled type="button">Selecciona tamaño y cobertura</button>
            )}
            {whatsAppHref ? (
              <a className="cinema-button cinema-button--quiet" href={whatsAppHref} rel="noreferrer" target="_blank">Compartir por WhatsApp</a>
            ) : (
              <button className="cinema-button cinema-button--quiet" disabled type="button">Compartir por WhatsApp</button>
            )}
          </div>
          <p className="vehicle-experience__whatsapp-note">WhatsApp se abre para que tú elijas el destinatario. El mensaje no se envía automáticamente.</p>
        </div>
      </div>
    </section>
  )
}
