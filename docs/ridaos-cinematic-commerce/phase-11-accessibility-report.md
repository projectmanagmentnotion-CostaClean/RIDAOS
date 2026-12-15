# Phase 11 — Accesibilidad

La matriz renderizada comprueba nombres de controles, alternativas de imágenes, desbordamientos, títulos y visibilidad de foco. El recorrido de teclado incluye el enlace de salto y el menú móvil. Los selectores de material y cobertura exponen su estado con `aria-pressed`. El movimiento reducido se emula mediante Chromium y los controles siguen operativos.

Se evalúa el contraste de texto sobre fondos sólidos mediante `--contrast-audit` en el ejecutor de rutas. Los fondos con imágenes, gradientes y opacidad se excluyen del cálculo y requieren revisión visual. Esta comprobación no constituye una certificación WCAG.

El reflujo a 262 píxeles CSS se registra por separado. El zoom nativo al 200 % y la lectura con tecnologías de asistencia requieren una sesión de navegador de escritorio y revisión manual. No se equipara el reflujo a una prueba de zoom real.

Se ejecutó axe-core con reglas WCAG 2 A/AA y 2.1 A/AA a 390 y 1440 píxeles en 46 rutas. Tras corregir nombres accesibles de navegación y del editor local, los 92 casos registraron cero infracciones automáticas. Axe dejó comprobaciones incompletas de contraste y otras reglas que necesitan revisión manual. Véase el [resumen](phase-11-evidence/axe-summary.json).

La comprobación de contraste complementaria mide texto sobre fondos sólidos y excluye combinaciones complejas. Las etiquetas DTI identificadas con contraste reducido se ajustaron en el CSS.
