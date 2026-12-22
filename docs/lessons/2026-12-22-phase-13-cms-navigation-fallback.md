# Retrospectiva — Navegación CMS para zonas sin destino dedicado

## Contexto

Durante la revisión autenticada de la Preview, Content Studio abrió la zona `CATALOG_FILTERS` desde el catálogo local, pero ninguna opción del menú de administración quedó marcada como actual.

## Problema y causa

El enlace genérico de Contenidos se desactivaba ante cualquier parámetro `zone`. Esa regla solo era correcta para zonas que ya tienen un destino dedicado (Productos, Servicios y SEO).

## Solución y evidencia

La selección genérica ahora cede el estado actual a un destino específico solo cuando un enlace de navegación comparte ruta y todos sus parámetros coinciden. Para otras zonas permanece activa “Contenidos”. Se añadieron casos de regresión para `CATALOG_FILTERS` y una zona desconocida.

Verificación local: suite 237/237, lint, TypeScript/Vite build (1,959 módulos) y `git diff --check` pasaron.

## Aplicabilidad, riesgos y aprendizaje transferible

Aplicable a menús que combinan una sección general con enlaces filtrados por query. Riesgo bajo: la selección depende de los destinos declarados en la propia navegación. No se propone cambio transferible al framework maestro; no hay aprendizaje reusable que justifique una PR.

