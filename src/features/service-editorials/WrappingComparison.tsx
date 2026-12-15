import { useId, useState } from 'react'
import { responsivePilot } from '../../lib/responsivePilot'

/** Two aligned views of the same generic pilot. The colour is a local study. */
export function WrappingComparison() {
  const [position, setPosition] = useState(50)
  const id = useId()
  return (
    <figure className="wrapping-comparison">
      <div className="wrapping-comparison__frame">
        <img src="/assets/editorial/pilot-concepts/wrapping-concept-r01.webp" alt="" width="1600" height="900" decoding="async"
          srcSet={responsivePilot('/assets/editorial/pilot-concepts/wrapping-concept-r01.webp')} sizes="(max-width: 800px) 100vw, 55vw" />
        <img className="wrapping-comparison__colour" src="/assets/editorial/pilot-concepts/wrapping-colour-study-r01.webp"
          alt="" width="1600" height="900" decoding="async" style={{ clipPath: `inset(0 0 0 ${position}%)` }}
          srcSet={responsivePilot('/assets/editorial/pilot-concepts/wrapping-colour-study-r01.webp')} sizes="(max-width: 800px) 100vw, 55vw" />
        <span className="wrapping-comparison__divider" aria-hidden="true" style={{ left: `${position}%` }} />
        <span className="wrapping-comparison__label wrapping-comparison__label--base" aria-hidden="true">Base</span>
        <span className="wrapping-comparison__label wrapping-comparison__label--colour" aria-hidden="true">Color</span>
      </div>
      <label htmlFor={id}>Comparar acabado conceptual</label>
      <input id={id} type="range" min="0" max="100" value={position} onChange={event => setPosition(Number(event.target.value))}
        aria-valuetext={`${position} % de imagen base`} />
      <figcaption>Estudio de color sobre una misma imagen conceptual. La cobertura y el acabado son ilustrativos.</figcaption>
    </figure>
  )
}

/** Fixed-camera comparison of the existing storefront illustrations. */
export function StorefrontComparison() {
  const [position, setPosition] = useState(50)
  const id = useId()
  return (
    <figure className="wrapping-comparison storefront-comparison">
      <div className="wrapping-comparison__frame">
        <img src="/assets/editorial/storefronts/storefront-glass-neutral-r01.svg" alt="" width="1200" height="800" decoding="async" />
        <img src="/assets/editorial/storefronts/storefront-glass-concept-r01.svg" alt="" width="1200" height="800" decoding="async"
          style={{ clipPath: `inset(0 0 0 ${position}%)` }} />
        <span className="wrapping-comparison__divider" aria-hidden="true" style={{ left: `${position}%` }} />
        <span className="wrapping-comparison__label wrapping-comparison__label--base" aria-hidden="true">Soporte</span>
        <span className="wrapping-comparison__label wrapping-comparison__label--colour" aria-hidden="true">Idea</span>
      </div>
      <label htmlFor={id}>Comparar el cristal y la idea conceptual</label>
      <input id={id} type="range" min="0" max="100" value={position} onChange={event => setPosition(Number(event.target.value))}
        aria-valuetext={`${position} % de soporte neutro`} />
      <figcaption>Ilustraciones alineadas de un espacio ficticio. La gráfica y su colocación son orientativas.</figcaption>
    </figure>
  )
}
