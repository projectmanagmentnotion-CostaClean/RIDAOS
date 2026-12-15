import { useState } from 'react'
import './neonLightingStudy.css'

export function NeonLightingStudySection() {
  const [scene, setScene] = useState<'day' | 'night'>('night')

  return (
    <section aria-labelledby="neon-light-study-title" className="neon-light-study content-section">
      <div className="neon-light-study__copy">
        <p className="home-services__eyebrow">ESTUDIO DE LUZ · REFERENCIA CONCEPTUAL</p>
        <h2 id="neon-light-study-title">Una idea, dos ambientes.</h2>
        <p>Prueba una variación de ambiente para orientar la conversación. La simulación no representa un rótulo, una instalación ni una prestación real.</p>
        <fieldset className="neon-light-study__controls">
          <legend>Ambiente conceptual</legend>
          <button aria-pressed={scene === 'day'} onClick={() => setScene('day')} type="button">Luz de día</button>
          <button aria-pressed={scene === 'night'} onClick={() => setScene('night')} type="button">Luz de noche</button>
        </fieldset>
      </div>
      <figure className="neon-light-study__visual" data-scene={scene}>
        <div aria-hidden="true" className="neon-light-study__room">
          {(['day', 'night'] as const).map(mode => <img key={mode} alt="" className={`neon-light-study__photo neon-light-study__photo--${mode}`}
            decoding="async" loading="lazy" width="1600" height="900"
            src={`/assets/editorial/neons/neon-study-${mode}-r01-1600.webp`}
            srcSet={`/assets/editorial/neons/neon-study-${mode}-r01-768.webp 768w, /assets/editorial/neons/neon-study-${mode}-r01-1600.webp 1600w`}
            sizes="(max-width: 760px) 100vw, 55vw" />)}
          <span className="neon-light-study__marker">LUZ / {scene === 'day' ? '01' : '02'}</span>
        </div>
        <figcaption>Simulación abstracta de ambiente; color, soporte y montaje deben confirmarse para cada proyecto.</figcaption>
      </figure>
    </section>
  )
}
