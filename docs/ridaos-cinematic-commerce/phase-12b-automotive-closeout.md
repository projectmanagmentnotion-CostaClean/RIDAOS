# Phase 12B — Integración y verificación

## Implementación

`AutomotiveCinematicHero` sustituye la cabecera de rotulación únicamente en la Preview habilitada. Cinco nodos reutilizables sostienen las tres posiciones visibles y las entradas y salidas. GSAP anima la posición continua, la escala, la opacidad, el desenfoque y la luz ambiental. Una nueva orden interrumpe la animación desde su posición actual. Las preferencias de movimiento reducido aplican el cambio inmediatamente. El escenario utiliza WebP de las referencias de taller proporcionadas y no contiene texto superpuesto.

Se mantienen controles nativos, teclado sobre las flechas, gestos táctiles y enlaces de presupuesto y configurador. La Preview utiliza exclusivamente las variantes autorizadas registradas en `phase-11b-originals-evidence.json`. La configuración de publicación sigue deshabilitada por defecto.

## Evidencia

El script `scripts/phase-12b-automotive-qa.mjs --record` ejecuta Chromium local sobre un build con `VITE_PHASE11B_AUTOMOTIVE=1`. Comprueba 320, 390, 768, 1440 y 1920 px, 12 diseños en ambos sentidos, navegación rápida, teclado, gesto táctil, transformación intermedia, movimiento reducido, 16 celdas, decodificación, desbordamiento, Axe WCAG A/AA, consola y solicitudes fallidas.

El resultado local está en `dist-review/phase-12b-qa/results.json`. La misma carpeta contiene las capturas de escritorio y móvil y `carousel-forward-reverse.gif`. Los recursos de revisión y las capturas se conservan localmente para evitar añadir datos comerciales visibles al historial Git. Las cifras de transferencia del informe son de laboratorio local.

## Límites

La autorización de los diseños cubre la Preview privada. La publicación pública sigue pendiente. Production, main, DNS, Stripe, Supabase y Brevo quedan fuera de este cambio. La integración con la rama DTI debe revisarse por diferencias antes de incorporar cambios y conservar sus modificaciones pendientes.
