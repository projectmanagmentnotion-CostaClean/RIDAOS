# Phase 11 — QA renderizado

La matriz usa Chromium headless sobre `dist` servido por HTTP de loopback. Las rutas administrativas se revisan en su modo local de demostración. Las solicitudes externas se bloquean durante la prueba.

## Reproducción

Ejecutar `npm run build` y después `node scripts/phase11-run-qa.mjs`, con `CHROME_PATH` apuntando a Chromium o Edge. El ejecutor guarda las capturas completas y el informe combinado en `qa-artifacts/`. La matriz comprende 46 rutas y los anchos 320, 375, 390, 768, 1024, 1440 y 1920. El reflujo adicional a 262 píxeles CSS es una prueba de anchura reducida, sin acreditar zoom nativo.

Las interacciones incluyen las 16 combinaciones de furgonetas, persistencia tras recarga, traslado a presupuesto, validación de borrador sintético y navegación por teclado. No se envían solicitudes comerciales ni pagos.

## Inspección visual

La revisión de capturas detectó que la limpieza de GSAP en movimiento reducido eliminaba propiedades CSS de los héroes de producto. Se limitó la limpieza a las propiedades animadas y se repitió la matriz sobre el build corregido. Las capturas seleccionadas se conservan en [evidencias](phase-11-evidence/). La referencia anterior está en [Phase 10](phase-10-evidence/).

La captura automatizada no reemplaza la revisión del propietario de los recursos definitivos.

La matriz reunió 322 capturas, sin errores de consola, solicitudes locales fallidas, imágenes rotas ni desbordamientos detectados. El menú devuelve el foco al cerrar y las 16 combinaciones conservan la selección al recargar. El borrador de presupuesto se valida sin envío. [Interacciones](phase-11-evidence/interaction-summary.json).

Las capturas seleccionadas corresponden al build visual anterior al ajuste final de contraste de etiquetas DTI y nombres accesibles. Se conservan las referencias de Phase 10 para comparar la evolución.
