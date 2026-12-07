# Retrospectiva — divulgación de precio en la ficha de neones

## Contexto

Durante una inspección del preview local de RIDAOS se recorrió la experiencia de la ficha de neones después de las verificaciones Phase 06B + 07A.

## Problema y causa

La ruta mostraba un precio de referencia de €300–€600, avisos genéricos sobre IVA y forma de pago, y frases que mencionaban un rango base. No se encontró una decisión de aprobación asociada; el texto procedía del registro de catálogo y de valores comerciales por defecto compartidos.

## Solución

La ficha local de neones ahora usa cotización sin rango numérico, sin condiciones de pago genéricas y sin suponer que la instalación se incluya o excluya. El resumen muestra “A consultar”. Las frases de FAQ se adaptaron a una propuesta individual y el canal de presupuesto sigue indicado como pendiente. Se añadió una prueba de regresión.

## Evidencia

- En el preview, el resumen muestra “Precio: A consultar” y “Total: A consultar”.
- El render no contiene €300–€600, “Precios sin IVA” ni “Anticipo requerido”.
- 136/136 tests, ESLint, TypeScript/Vite build y `git diff --check` pasaron después del cambio.

## Aprendizaje reusable

Los datos presentes en un modelo de catálogo y los valores por defecto compartidos no prueban por sí mismos que el propietario haya aprobado precios o condiciones. Cuando la página es de presupuesto y falta evidencia de aprobación, la interfaz debe mantener la propuesta abierta y evitar representar un total estimado.

## Aplicabilidad, riesgos y propuesta

Revisar cada ruta comercial no DTI antes de publicación: el cambio se limitó a neones y no demuestra que los avisos genéricos de otras familias estén aprobados. No se propone actualizar el Digital Development Framework: la regla de documentar evidencia y separar decisiones del propietario ya existe. Se registra esta lección local sin sincronizar el framework maestro.
