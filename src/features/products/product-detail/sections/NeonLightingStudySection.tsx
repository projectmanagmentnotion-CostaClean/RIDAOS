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
          <img alt="" className="neon-light-study__photo" decoding="async" loading="lazy" src="/assets/editorial/neons/neon-light-form-concept-r01.jpg" />
          <div className="neon-light-study__tube" />
          <span className="neon-light-study__marker">LUZ / {scene === 'day' ? '01' : '02'}</span>
        </div>
        <figcaption>Simulación abstracta de ambiente; color, soporte y montaje deben confirmarse para cada proyecto.</figcaption>
      </figure>
    </section>
  )
}
