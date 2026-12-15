# Phase 11 — Rendimiento local

El ejecutor admite `--performance-samples` sobre `dist`. Toma tres muestras por ruta a 390 y 1440 píxeles con caché desactivada y sin limitación de red o CPU. El observador registra el último candidato LCP, cambios de diseño y tareas largas durante el asentamiento inicial.

La suma del exceso sobre 50 ms de tareas largas es un indicador de laboratorio del ejecutor. No es Lighthouse TBT ni una medida de INP de usuarios. Las mediciones no describen conexiones móviles reales. Los recursos definitivos pueden modificar el resultado.

Home utiliza variantes WebP adaptadas al ancho, con recorte vertical móvil y prioridad alta para el hero. Las páginas de producto conservan la carga diferida de imágenes secundarias. Las animaciones respetan la preferencia de movimiento reducido.

## Resultados

Medianas de tres muestras locales en Edge Chromium. LCP en milisegundos.

| Ruta | LCP 390 / 1440 | CLS 390 / 1440 | Exceso tareas largas 390 / 1440 |
| --- | --- | --- | --- |
| Home | 388 / 504 | 0 / 0,0124 | 0 / 0 |
| DTI | 384 / 508 | 0 / 0,00065 | 0 / 0 |
| Furgonetas | 520 / 488 | 0 / 0 | 0 / 0 |
| Wrapping | 412 / 476 | 0 / 0 | 0 / 0 |
| PPF | 408 / 392 | 0 / 0 | 0 / 0 |
| Administración | 80 / 432 | 0 / 0,219 | 0 / 0 |
| Atención interna | 360 / 152 | 0 / 0,532 | 0 / 0 |

Las rutas internas de demostración presentan desplazamientos al resolver paneles asíncronos. Queda pendiente estabilizar esos estados para la aceptación de rendimiento del panel interno.

[Muestras originales](phase-11-evidence/performance-samples.json). Home a 1440 registró aproximadamente 469 KB de JavaScript y 156 KB de CSS según los bytes codificados observados. La matriz precarga imágenes para las capturas completas y su volumen no equivale a la carga inicial normal.
