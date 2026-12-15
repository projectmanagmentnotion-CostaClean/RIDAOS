import { useState } from 'react'
import { pilotConcepts } from '../../../../lib/pilotConcepts'
import { responsivePilot } from '../../../../lib/responsivePilot'
import './materialDetailStudy.css'

const studies = {
  dti: {
    image: pilotConcepts.dti,
    focus: '65% 58%',
    title: 'DTI, de la lámina al detalle.',
    overview: 'Observa la composición de la lámina antes de preparar tu archivo.',
    detail: 'En el detalle, revisa la legibilidad de líneas y textos de tu diseño.',
  },
  textile: {
    image: pilotConcepts.textile,
    focus: '51% 43%',
    title: 'El acabado empieza en la prenda.',
    overview: 'Valora la ubicación del diseño sobre la superficie de la prenda.',
    detail: 'Revisa la textura como referencia visual al elegir la técnica.',
  },
  stickers: {
    image: pilotConcepts.stickers,
    focus: '52% 56%',
    title: 'Contorno y superficie.',
    overview: 'Visualiza la forma general de la pegatina y su composición.',
    detail: 'Revisa los bordes de la referencia al definir el troquel.',
  },
} as const

export function MaterialDetailStudy({ family }: { family: keyof typeof studies }) {
  const [detail, setDetail] = useState(false)
  const study = studies[family]
  return (
    <section className="material-study content-section" aria-labelledby="material-study-title">
      <div className="material-study__copy">
        <p className="home-services__eyebrow">ESTUDIO DE MATERIAL · CONCEPTO</p>
        <h2 id="material-study-title">{study.title}</h2>
        <p aria-live="polite">{detail ? study.detail : study.overview}</p>
        <div className="material-study__controls" role="group" aria-label="Encuadre de referencia">
          <button type="button" aria-pressed={!detail} onClick={() => setDetail(false)}>Vista general</button>
          <button type="button" aria-pressed={detail} onClick={() => setDetail(true)}>Detalle</button>
        </div>
      </div>
      <figure className="material-study__figure" data-detail={detail}>
        <div className="material-study__frame">
          <img src={study.image} srcSet={responsivePilot(study.image)} sizes="(max-width: 760px) 100vw, 55vw"
            alt="" width="1600" height="900" loading="lazy" decoding="async" style={{ transformOrigin: study.focus }} />
        </div>
        <figcaption>Imagen conceptual provisional. El recorte es ilustrativo y no acredita un trabajo realizado.</figcaption>
      </figure>
    </section>
  )
}
