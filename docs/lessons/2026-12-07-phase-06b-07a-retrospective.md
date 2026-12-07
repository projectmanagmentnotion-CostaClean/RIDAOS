# Retrospectiva — RIDAOS Phase 06B + 07A continuation — 2026-12-07

## Contexto y resultado

Se retomó la estabilización local de RIDAOS Cinematic Commerce desde el commit `d1ddddc`, en `feat/ridaos-cinematic-commerce-phase-01`. La meta era desbloquear la revisión visual del build, cerrar módulos de movimiento independientes de recursos originales y dejar evidencias honestas para la decisión de Release Candidate.

## Cambio y evidencia

- Se detectó visualmente que el hero DTI seguía comprimido entre 681 y 760 px. El breakpoint nuevo apila texto y producto, verificado en Chrome contra la compilación local.
- PPF ahora resalta la zona conceptual elegida, con el aviso de que la zona real depende del instalador. Neones ahora tiene alternancia de ambiente día/noche, identificada como simulación y con transiciones desactivadas bajo movimiento reducido.
- Los reveals GSAP compartidos bajaron a un máximo de 0,6 s, dentro del límite de 0,62 s del handoff.
- Chrome mostró la Home, DTI, rotulación de furgonetas, PPF y neones desde `dist` en `127.0.0.1:5188`. El estado DTI no contenía archivo ni envío de pedido.
- `npm test -- --test-reporter=dot`: 133/133; `npm run lint`: pasa; `npm run build -- --logLevel error`: pasa. Las 22 familias se inspeccionaron en la primera vista a un ancho común estrecho (~703 px), pero la revisión de página completa y varios anchos, zoom 200 %, Axe/Lighthouse y la repetición DTI aislada siguen sin evidencia suficiente.
- No se modificaron producción, pagos, Supabase remoto ni configuración de publicación; no hubo push, merge ni despliegue.

## Causa, límites y aprendizaje

El defectuoso encuadre estrecho no aparecía en el barrido estructural: no producía overflow, pero el texto y visual compartían espacio de forma visualmente inadecuada. Por eso una medida DOM de overflow no equivale a aceptación de composición. La evidencia es específica de esta ruta y breakpoint; no justifica aún una regla global para todos los heroes.

No se identifica una lección reusable con evidencia suficiente para proponer al framework maestro. La retrospectiva queda local conforme a `framework/FEEDBACK.md`; `scripts/lesson.py` no existe en el repositorio. No se sincronizaron cambios al framework maestro.

## Siguiente acción

Conservar el preview local activo y las cinco páginas principales abiertas. Mantener el RC bloqueado hasta completar revisión renderizada de las 22 familias, accesibilidad y rendimiento, prueba DTI sintética aislada, recursos autorizados y hechos comerciales pendientes.

## Continuación — 2026-12-07

- La regresión automatizada del enlace de salto añadió evidencia para 22 familias a 390 y 1440 px: 44/44 casos correctos, con foco visible y sin navegación a NotFound. Se registra en `qa-artifacts/phase-07a-2026-12-07T17-01-07-153Z/skip-link-regression-report.json` y en el commit `34c3ef0`.
- Una comprobación posterior con la UI nativa de Chrome confirmó 200 % en la ruta local Contacto y la captura del área visible no mostró desbordamiento horizontal; el zoom se restauró a 100 %. Junto con Home, hay evidencia de 200 % en dos páginas. Chrome expuso varias ventanas/pestañas en la misma superficie, por lo que la inspección no se extendió a las restantes rutas.
- No se repitió la suite ni el build porque no hubo cambios de aplicación. No se realizó tráfico a proveedores, pagos, acciones remotas ni cambios en Production. El trabajo restante depende de la certificación de zoom/Axe/tecnología asistiva y de los accesos, documentos y recursos del propietario ya listados en el cierre.
