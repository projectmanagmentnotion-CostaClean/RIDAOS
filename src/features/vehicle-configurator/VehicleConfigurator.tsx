import { useMemo, useState } from 'react'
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
import './vehicleConfigurator.css'

function VanConcept({ combinationId, size, coverage }: { combinationId: string | null; size: VehicleSize | null; coverage: VehicleCoverage | null }) {
  const coveragePath = coverage === 'basica'
    ? 'M104 180h204v8H104z'
    : coverage === 'parcial'
      ? 'M101 104h207v84H101z'
      : coverage === 'semi-integral'
        ? 'M97 101h326v88H97z'
        : coverage === 'integral'
          ? 'M78 83h350c16 0 29 7 39 20l70 91c6 8 9 18 9 28v25H54v-35c0-17 5-32 14-48l10-17V83Z'
          : null

  return (
    <div className="vehicle-concept" data-coverage={coverage ?? 'none'} data-size={size ?? 'none'} key={combinationId ?? 'unselected'}>
      <div aria-hidden="true" className="vehicle-concept__light" />
      <svg aria-hidden="true" className="vehicle-concept__van" viewBox="0 0 640 290">
        <defs>
          <linearGradient id="vehicle-body" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#2c3231" />
            <stop offset="0.55" stopColor="#151a1a" />
            <stop offset="1" stopColor="#0b0e0e" />
          </linearGradient>
          <linearGradient id="vehicle-window" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#b4d5d3" stopOpacity="0.42" />
            <stop offset="1" stopColor="#446261" stopOpacity="0.16" />
          </linearGradient>
        </defs>
        <path d="M78 83h350c16 0 29 7 39 20l70 91c6 8 9 18 9 28v25H54v-35c0-17 5-32 14-48l10-17V83Z" fill="url(#vehicle-body)" stroke="#9ab4af" strokeOpacity=".56" strokeWidth="2" />
        {coveragePath ? <path className="vehicle-concept__coverage" d={coveragePath} /> : null}
        <path d="M424 101h-93v93h182l-59-76c-7-11-17-17-30-17Z" fill="url(#vehicle-window)" stroke="#83a8a4" strokeOpacity=".52" strokeWidth="1.5" />
        <path d="M310 101H98v93h212v-93Z" fill="#202827" stroke="#83a8a4" strokeOpacity=".28" strokeWidth="1.5" />
        <path d="M310 100v127M99 100v126M521 196h28M76 197h18" fill="none" stroke="#c5d2ce" strokeOpacity=".42" strokeWidth="2" />
        <path d="M110 211h360" fill="none" stroke="#e2ff41" strokeOpacity=".56" strokeWidth="2" />
        <path d="M58 212h29M528 212h20" fill="none" stroke="#e2ff41" strokeOpacity=".72" strokeWidth="4" />
        <circle cx="158" cy="231" r="34" fill="#090b0b" stroke="#8c9995" strokeWidth="3" />
        <circle cx="158" cy="231" r="15" fill="#252b29" stroke="#c4d2cc" strokeOpacity=".48" strokeWidth="2" />
        <circle cx="463" cy="231" r="34" fill="#090b0b" stroke="#8c9995" strokeWidth="3" />
        <circle cx="463" cy="231" r="15" fill="#252b29" stroke="#c4d2cc" strokeOpacity=".48" strokeWidth="2" />
        <path d="M70 248h484M89 80h315" fill="none" stroke="#e2ff41" strokeOpacity=".2" strokeWidth="1" />
      </svg>
      <div className="vehicle-concept__caption">
        <span>ILUSTRACIÓN CONCEPTUAL</span>
        <strong>{combinationId ? 'Vista de referencia' : 'Elige una combinación'}</strong>
      </div>
    </div>
  )
}

export function VehicleConfigurator() {
  const initialSelection = getVehicleSelectionFromHash(window.location.hash)
  const [size, setSize] = useState<VehicleSize | null>(initialSelection.size)
  const [coverage, setCoverage] = useState<VehicleCoverage | null>(initialSelection.coverage)
  const summary = useMemo(() => getVehicleSelectionSummary(size, coverage), [size, coverage])
  const combinationId = size && coverage ? `${size}-${coverage}` : null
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
          <VanConcept combinationId={combinationId} coverage={coverage} size={size} />
          <p aria-live="polite" className="vehicle-experience__selection">
            {summary ?? 'Aún no has seleccionado una combinación.'}
          </p>
          <p className="vehicle-experience__asset-note">Ilustración conceptual: no es una fotografía ni representa un trabajo de RIDAOS. El resaltado solo identifica la selección y no especifica la cobertura final.</p>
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
