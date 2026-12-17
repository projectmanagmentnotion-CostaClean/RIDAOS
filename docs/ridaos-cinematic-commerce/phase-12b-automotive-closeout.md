# Phase 12B — Integración y verificación

## Implementación

`AutomotiveCinematicHero` sustituye la cabecera de rotulación en la Preview habilitada. Se reutilizan cinco nodos de imagen para continuidad de transición, pero el estado visual muestra una sola furgoneta en foco a la vez. GSAP anima posición, escala, opacidad, desenfoque y luz ambiental; el cambio nuevo interrumpe el anterior desde su posición actual. Las preferencias de movimiento reducido aplican el estado final inmediatamente. El escenario usa WebP de las referencias de taller proporcionadas y no contiene texto editorial detrás del vehículo. La composición preserva sombra de contacto, proporción y un hero a todo el ancho y la altura útil del viewport.

Se mantienen controles nativos, teclado sobre las flechas, gestos táctiles y enlaces de presupuesto y configurador. La Preview utiliza exclusivamente las variantes autorizadas registradas en `phase-11b-originals-evidence.json`. La configuración de publicación sigue deshabilitada por defecto.

## Evidencia

El script `scripts/phase-12b-automotive-qa.mjs` ejecuta Chromium local sobre un build con `VITE_PHASE11B_AUTOMOTIVE=1`. La evidencia de 2026-12-17 comprueba 320, 375, 390, 768, 1024, 1440 y 1920 px, 12 diseños, 16 celdas independientes, dos alturas reducidas, decodificación, desbordamiento, Axe (sin hallazgos en esta ruta), reduced motion, consola y solicitudes fallidas. La ejecución específica de movimiento prueba ida/vuelta, exclusiones, history y reduced motion. Los 18 full-page captures son una muestra representativa de nueve rutas a 390/1440, no 22 familias.

El resultado local actualizado está en `dist-review/phase-12b-qa-2026-12-17/results.json`; las capturas y `visual-captures.json` están en la misma carpeta. El laboratorio cargó 121 recursos, transfirió 15,758,228 bytes (imágenes: 15,447,312; JS: 270,954) y registró 160 ms de navegación bajo las condiciones del runner; esto no es LCP, CLS ni medición de campo. Las capturas son muestra, no revisión visual de todas las rutas. Los originales con rotulación comercial y recursos de revisión privada permanecen fuera del historial Git.

## Límites

La autorización de los diseños cubre la Preview privada. La publicación pública sigue pendiente. Production, main, DNS, Stripe, Supabase y Brevo quedan fuera de este cambio. La integración con la rama DTI debe revisarse por diferencias antes de incorporar cambios y conservar sus modificaciones pendientes.
