# Phase 11 — Movimiento

| Experiencia | Comportamiento |
| --- | --- |
| Home | Entrada editorial y navegación directa, sin bloquear los CTA. |
| Furgonetas | Interpolación GSAP de geometría en un SVG estable y revelado de cobertura. Selección accesible por teclado y táctil. |
| Materiales | Recorte CSS de la misma referencia al elegir detalle. |
| Wrapping y PPF | Selección contextual y superposición orientativa sobre la referencia disponible. |
| Luz | Cambio de ambiente conceptual por CSS. |

El sistema respeta `prefers-reduced-motion`. La limpieza de GSAP conserva las propiedades CSS propias de los componentes. Los efectos se revierten al desmontar la página. Los controles mantienen su estado aunque el movimiento esté reducido.

La representación de vehículos es una ilustración orientativa, sin rotación 360 ni fotografías incompatibles presentadas como comparación real.
