# Phase 12 — Consolidación final y cierre local

Fecha de evidencia: 2026-12-17. Rama de integración: `feat/ridaos-phase-12b-automotive-carousel`.

## Resultado de consolidación

La rama actual contiene como ancestros los avances de `feat/ridaos-cinematic-commerce-phase-01` (`97912a4`) y `feat/ridaos-phase-11b-visual-assets` (`b956c83`). No se requiere un merge local de esas ramas: el showroom, la tienda y los recursos de Phase 11B ya forman parte del historial de esta rama. La punta local de Phase 01 está 60 commits por detrás de la actual; el diff común reporta 170 archivos y refleja fases intermedias, no 60 cambios pendientes independientes.

| Ref | SHA observado | Relación / decisión |
| --- | --- | --- |
| `feat/ridaos-phase-12b-automotive-carousel` | `402607be7a666746e57d04f9340292228da7420d` | Cierre visual local; verificación 188/188, lint, build y QA comercial documentados abajo |
| `feat/ridaos-cinematic-commerce-phase-01` / origin | `97912a443f783c9bcd19831376c7324ea8a303a1` | Ancestro de la rama actual |
| `feat/ridaos-phase-11b-visual-assets` | `b956c83` | Ancestro de la rama actual; no crear merge redundante |
| `feat/dti-performance-lab-v1-6` | `261a51984a5702c61db82c4bc8375c653e6a9ed8` | Worktree aparte; misma base antigua pero divergente. No hacer merge completo. |
| `main` / `origin/main` | `1b21fb68d527fc73b6c15280ac0a7f0c34bcab4e` | Sin cambios ni merge |

El checkout DTI en `C:/Users/USUARIO/.codex/worktrees/ridaos-dti-brevo/RIDAOS` incluye trabajo propio de DTI checkout/consentimiento, esquema y Edge Functions. Se preserva. Cualquier integración futura debe escoger commits/cambios concretos, hacer revisión de diffs por entorno y proteger DTI-only; no cherry-pick automático ni merge del worktree entero.

## Riesgo de distribución remota

GitHub connector identifica `projectmanagmentnotion-CostaClean/RIDAOS` como repositorio **público**. El historial local candidato incluye hojas de contacto de Phase 11B y evidencia derivada con rotulaciones comerciales (`docs/ridaos-cinematic-commerce/phase-11b-evidence/`). La autorización del propietario permite mostrar los doce diseños en la Preview privada; no amplía ese permiso a publicación pública del material. Una eliminación en un commit nuevo no borraría los blobs accesibles en el historial previo. Por ello, este checkout no se ha enviado al remoto ni desplegado desde la rama candidata. No cambiar visibilidad del repositorio ni reescribir historial sin una decisión explícita y un plan de preservación.

La conectividad GitHub por shell falló por resolución DNS. El acceso de lectura del conector confirma que la rama objetivo todavía no contiene estos SHA. La alternativa segura requiere que el propietario autorice uno de estos cambios de distribución: convertir el repositorio en privado y verificar los usuarios con acceso, o preparar un historial/artefacto remoto sin las hojas de contacto ni contenido de Preview privada, conservando el material confidencial solo en un canal privado. Después, volver a revisar el diff completo y hacer un push fast-forward sin `--force`.

## Comercial UX y estado visual

- La norma permanente ahora prioriza escena, jerarquía, narrativa y conversión antes de compactar. La densidad cambia por tipo de tarea; disclosures son progresivos y accesibles, no una eliminación de contenido.
- Home móvil (390 px): la estructura anterior midió 5.122 px. Se dejan tres tarjetas principales abiertas y se agrupan las ocho restantes en dos disclosures; la captura actual mide 3.387 px (-33,9 %) y conserva las 11 tarjetas/enlaces. La automatización comprueba expansión/cierre mediante teclado Space y apertura de ambas familias; sin overflow.
- Catálogo: agrupación progresiva de contexto, familias, guías y productos, sin borrar categorías de producto no vacías; se quitó la categoría vacía, se acortaron encabezados y se mantienen productos disponibles.
- Presupuesto: selector de servicio compacto a dos columnas en móvil, etiquetado como grupo; el borrador local no se presenta como enviado.
- Rutas comerciales: la matriz local cubre 37 rutas × siete anchos (259 controles geométricos). Se capturaron 27 familias/rutas a 390 y 1440 px (54 capturas completas), incluidos catálogo, servicios, productos, presupuesto, guía, carrito, checkout, cuenta, ayuda y legal. La matriz de rutas cubre 37 endpoints comerciales; 10 rutas no tienen captura completa independiente en esta pasada.
- La revisión renderizada detectó cortes de palabras en el hero del catálogo de escritorio y solapamiento entre el vehículo conceptual y su título en móvil. Se reajustaron escala tipográfica, imagen y bloque de contexto móvil; la captura final conserva el texto completo y separa el vehículo de sus rótulos.
- Las fichas de productos muy extensas ahora abren el bloque de cantidad y resumen el resto de opciones en paneles nativos con selecciones actuales; los errores abren su grupo y la selección no lo cierra. La plantilla detallada se mantiene accesible en un panel contextual dentro de la subida. En las capturas móviles iniciales/finales de esta sesión: pegatinas 15.582 → 9.594 px (-38,4 %), flyers 17.720 → 10.584 px (-40,3 %), tarjetas 17.965 → 10.154 px (-43,5 %) y vinilo 10.811 → 8.204 px (-24,1 %). Aún son páginas técnicas largas; estas medidas son evidencia de la vista completa local, no una meta universal de altura.
- Las alturas capturadas de catálogo se redujeron de unos 25.558 px a unos 3.500–3.800 px en móvil en la secuencia de compactación. Son medidas del contenido y estado capturado, no un presupuesto universal de altura.
- Contacto conserva canales confirmados, mapa bajo consentimiento y vínculo a reseñas auténticas. No se inventan precios, testimonios ni confirmaciones de envío.

## Automotive y Signature Motion

El detalle técnico/evidencia del showroom está en [Phase 12B closeout](phase-12b-automotive-closeout.md). Las 12 variantes autorizadas, 16 celdas del configurador, taller con profundidad, sombra, enfoque en un solo vehículo, controles táctiles/teclado, GSAP interrumpible y movimiento reducido se mantienen. El stack Signature Motion usa la View Transition nativa con fallback CSS en rutas elegibles, excluye rutas sensibles/formularios y respeta historial y reduced motion. Véase [Motion Design System](motion-design-system.md).

La revisión del Preview Vercel observa SSO activado (`deploymentType=all_except_custom_domains`) y el deployment READY `8a80c42101dcbc3f4310739e6c09b0a513df09bb` (`8a80c42`), en `ridaos-nri8pifvk-projectmanagmentnotion-costacleans-projects.vercel.app`. Ese SHA no incorpora el trabajo local posterior `074638a`/`a81e831`/`1d4b535`. La UI y configuración de la Preview anterior están protegidas; la Preview candidata actualizada queda pendiente del límite de distribución anterior. Production no se modificó.

## QA y límites de certificación

En el build local actual la evidencia registra: `npm test` 188/188; lint PASS; TypeScript/build PASS (516 módulos); `git diff --check` PASS; 259 controles geométricos de 37 rutas PASS; 54 capturas completas de 27 rutas/familias en móvil y escritorio; y verificación focalizada del hero con reduced motion, teclado, gesto, consola y solicitudes de red sin fallos. QA adicional confirma que se conservan las selecciones al abrir/cerrar paneles configurables y que la guía de plantillas sigue íntegra al expandirse. El modo motion comprobó history atrás/adelante y exclusión de checkout. La corrida comercial ampliada ejecutó Axe WCAG A/AA en 74 combinaciones de 37 rutas × 390/1440 px: cero violaciones confirmadas, cero hallazgos incompletos salvo contraste, cero errores de consola y cero solicitudes fallidas. Axe dejó `color-contrast` como revisión manual incompleta en las 74 pantallas por fondos/gradientes complejos; no se certifica contraste completo.

Datos del runner automotriz: 121 recursos, transferencia total 15.758.228 bytes (imágenes 15.447.312, JS 270.954), navegación 160 ms en ese escenario local. Estas cifras no son LCP/CLS/TBT estandarizados, INP, ni datos de campo. Axe sí cubre las 37 rutas a 390 y 1440 px, pero su regla de contraste queda en revisión manual; los otros cinco anchos cuentan con geometría/desbordamiento, no con Axe. No se verificaron zoom real al 200 % en todas las familias, lector de pantalla ni métricas reales de usuarios. El full-page capture no ejecuta Axe por sí mismo.

La certificación remota PASS_AND_CLEANED no se repitió. Las verificaciones automatizadas locales incluyen regresiones DTI, políticas de compra DTI-only, validación de archivos y carrito; los cambios recientes de DTI fueron semánticos de accesibilidad y no alteran la operación comercial. No se tocaron Stripe LIVE, Supabase, Brevo, pagos, correo real ni Production. No repetir la limpieza del pedido sintético sin regresión y autorización pertinente.

## Puertas de salida pendientes

1. Resolver distribución privada del candidato: GitHub está verificado como público y el historial de la rama contiene hojas de contacto/evidencia de rotulaciones cuya autorización se limita a Preview privada. Se necesita una ruta privada (repo con acceso restringido o artefacto/historial candidato saneado) antes de push; no borrar los recursos de la historia ni enviarlos públicamente. Después, desplegar solo Preview protegida y verificar SHA y rutas renderizadas.
2. Terminar la revisión visual focalizada de las 10 rutas que no tuvieron captura completa independiente en esta pasada, y verificar estados/combinaciones adicionales con muestras específicas.
3. Completar revisión accesible de todas las familias (contraste manual, teclado, zoom 200 % y lector de pantalla) y rendimiento de laboratorio reproducible (LCP/CLS/TBT y solicitudes críticas); reunir datos de campo solo cuando existan. Las 74 comprobaciones Axe no sustituyen contraste manual ni zoom.
4. Mantener el dashboard actual identificado como demo y usar el ADR de Phase 13A como mapa; no iniciar reconstrucción completa ni introducir bibliotecas todavía.

**Phase 12:** implementación local avanzada, consolidación de ramas locales verificada; distribución/Preview candidata y certificación integral siguen pendientes. **RC:** NO-GO.
