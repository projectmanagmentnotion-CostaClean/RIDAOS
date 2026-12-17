# Retrospectiva — Phase 12 final consolidation + Phase 13A

## Contexto

Se consolidó en local una rama comercial que ya contenía Phase 01 y Phase 11B. Se comprobó un worktree DTI divergente y se dejó aislado. La revisión de capturas mostró que el Home seguía apilando once tarjetas en móvil aunque existieran grupos visuales coherentes.

## Problema y causa

El agrupamiento visual de servicios se implementó como simples encabezados de sección, por lo que todas las tarjetas secundarias ocupaban pantalla desde el primer scroll. Además, el repositorio de GitHub es público y el historial de la rama contiene hojas de contacto con rótulos autorizados solo para una Preview privada. Un push expondría contenido fuera del alcance aprobado, aunque el despliegue de Vercel esté protegido.

## Resolución

Se conservaron los tres servicios principales como primer bloque y las otras dos familias en disclosures nativos. Los nombres, descripciones, imágenes, enlaces y acciones siguen en DOM y se pueden abrir con teclado. Se documentó la relación de ramas, la separación DTI y el límite de distribución. Se preparó el ADR de dashboard, dejando el panel actual como demo.

## Evidencia

- Suite Node: 189/189. Se añadió una regresión para impedir que un selector de archivo vacío muestre el aviso falso «Archivo confirmado».
- Lint y build (TypeScript + Vite): PASS.
- QA comercial: 259 controles geométricos, sin errores de consola ni solicitudes fallidas; Home disclosure abre/cierra con Space.
- 74 capturas full-page actualizadas (37 endpoints a 390/1440); Home a 390 px: 5.122 → 3.387 px, reducción del 33,9 %, con 11 tarjetas conservadas.
- Se corrigieron los cortes de palabras de los heroes de categorías en todos los tamaños medidos y el solapamiento del vehículo conceptual en móvil. Las páginas de pegatinas, flyers, tarjetas y vinilo bajaron entre 24–44% en altura móvil mediante disclosures nativos que conservan las opciones y estados.
- El runner comercial pasó 259 controles geométricos y 74 combinaciones Axe (37 rutas × 390/1440), sin violaciones confirmadas, errores de consola ni solicitudes fallidas. El contraste sobre gradientes queda como comprobación humana. Todas las rutas tienen captura completa a 390 y 1440 px; `/upload` representa la misma guía visual que `/guia`.
- Revisiones focalizadas de automotive/motion están en `dist-review/phase-12b-qa-2026-12-17/`; no constituyen certificación completa de 22 familias, lector de pantalla o zoom 200 %.
- Build de TypeScript/Vite PASS con 516 módulos; lint y `git diff --check` PASS.
- Evidencia Git confirma Phase 01 y 11B como ancestros; DTI vive en worktree independiente; `main` sin cambios.

## Aprendizaje y transferibilidad

Primero revisar y resolver la jerarquía de contenido, luego elegir compactación progresiva por familia; validar altura y disponibilidad de contenido en el mismo navegador y viewport. La regla de proteger datos/recursos con alcance de Preview ya existe en el Framework 1.1.0; no se propone duplicarla ni actualizar el Framework maestro. La evidencia de altura es local a Chromium emulado.

## Riesgos / trabajo pendiente

El push actual es inseguro en el repositorio público debido al contenido histórico de Preview privada. Se comprobó una alternativa oficial de Vercel prebuilt que evita subir el historial, pero el build local falló porque Windows bloqueó la creación de symlinks (`EPERM`) en la caché del builder. No se intentó eludir esa barrera; la descarga temporal de variables fue eliminada sin inspeccionarla y no se creó ningún deployment. La Preview sigue en `8a80c42`, no en este candidato. Requiere revisión posterior de contraste manual, zoom real, lector de pantalla y métricas de rendimiento reproducibles. Production, pagos reales, mensajería, main y DNS no se tocaron.

## Propuesta al estándar maestro

No se propone ninguna modificación: la guía existente cubre seguridad, revisión de activos, diseño responsive y retrospectiva. No se sincronizan datos privados ni código de cliente.
