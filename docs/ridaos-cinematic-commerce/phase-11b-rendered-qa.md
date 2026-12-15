# QA diferencial renderizado · Phase 11B

Se utilizó Edge Chromium mediante CDP sobre `dist` para Home, DTI, pegatinas, furgonetas, wrapping, PPF, rotulación comercial y neones. Se capturaron las seis anchuras 320, 375, 390, 768, 1024, 1440 y 1920. Las 56 capturas no mostraron desbordamientos, errores de consola ni solicitudes locales fallidas. Los informes locales están en `qa-artifacts/phase-11-2026-12-15T13-53-20-353Z`, `13-54-07-720Z` y `13-57-33-127Z` con el prefijo completo correspondiente.

Axe en 390 y 1440 px registró cero infracciones automáticas para las ocho rutas. Quedan comprobaciones manuales de contraste sobre imágenes y de algunas etiquetas señaladas como incompletas por Axe. La prueba de interacciones verificó foco visible, cierre de menú con Escape, 16 selecciones y persistencia, y validación del borrador de presupuesto sin envío. La prueba del showroom local pasó las 12 selecciones y la preferencia de movimiento reducido.

## Rendimiento local

Tres muestras por ruta a 390 y 1440 px, caché desactivada, sin limitación de CPU o red. Valores medianos de LCP en ms, CLS y exceso de tareas largas en ms.

| Ruta | LCP 390 / 1440 | CLS 390 / 1440 | Exceso 390 / 1440 |
| --- | --- | --- | --- |
| Home | 380 / 520 | 0 / 0,0124 | 0 / 0 |
| DTI | 412 / 512 | 0 / 0,00065 | 0 / 0 |
| Furgonetas | 528 / 440 | 0 / 0 | 0 / 0 |
| Wrapping | 416 / 484 | 0 / 0 | 0 / 0 |
| PPF | 416 / 384 | 0 / 0 | 0 / 0 |

Son mediciones locales previas al showroom de desarrollo. El exceso de tareas largas es un indicador del ejecutor, sin equivalencia certificada con Lighthouse TBT o INP de campo. Las imágenes finales y las conexiones reales pueden cambiar los resultados. El showroom privado no forma parte del build normal.

La prueba diferencial posterior del showroom comprobó 12/12 selecciones, carga de imágenes, móvil y movimiento reducido. La Preview protegida del checkpoint `c852930` respondió con la aplicación autenticada y HTTP 200 para los conceptos DTI y pegatinas y el SVG de furgonetas. El endpoint de revisión privada respondió 404. La comprobación no certifica visualmente los diseños de terceros.

La continuación añade referencias desplegables y reintento tras bloqueo de una imagen. El QA del showroom pasó también el comparador de wrapping con teclado y la decodificación de ambas vistas. Edge capturó siete tamaños de wrapping entre 320 y 1920 px sobre dist. La Preview e020ea2 respondió 200 para el estudio y 404 para referencias privadas.

## Verificación diferencial del acabado actual

Sobre el build del código `3a129f4`, Edge Chromium capturó 56 páginas completas de Home, DTI, pegatinas, textil, furgonetas, wrapping, PPF y neón a 320, 375, 390, 768, 1024, 1440 y 1920 px. Los informes locales son `qa-artifacts/phase-11-2026-12-15T15-47-55-533Z/report.json` y `qa-artifacts/phase-11-2026-12-15T15-48-55-421Z/report.json`. En estas capturas hubo cero desbordamientos, imágenes rotas o sin texto alternativo, controles recortados o sin nombre, errores de consola, excepciones y solicitudes locales fallidas. La emulación de movimiento reducido coincidió en los 56 casos.

Se ejecutaron lotes de capturas con `--phase-10-shard=0`. Las pruebas de interacción de vehículos y presupuestos se omiten en ese modo y sus campos vacíos del informe no indican un fallo funcional. Su evidencia independiente figura arriba. No se comprobó zoom real mediante esta ejecución.
