# Retrospectiva — Phase 12 final consolidation + Phase 13A

## Contexto

Se consolidó en local una rama comercial que ya contenía Phase 01 y Phase 11B. Se comprobó un worktree DTI divergente y se dejó aislado. La revisión de capturas mostró que el Home seguía apilando once tarjetas en móvil aunque existieran grupos visuales coherentes.

## Problema y causa

El agrupamiento visual de servicios se implementó como simples encabezados de sección, por lo que todas las tarjetas secundarias ocupaban pantalla desde el primer scroll. Además, el repositorio de GitHub es público y el historial de la rama contiene hojas de contacto con rótulos autorizados solo para una Preview privada. Un push expondría contenido fuera del alcance aprobado, aunque el despliegue de Vercel esté protegido.

## Resolución

Se conservaron los tres servicios principales como primer bloque y las otras dos familias en disclosures nativos. Los nombres, descripciones, imágenes, enlaces y acciones siguen en DOM y se pueden abrir con teclado. Se documentó la relación de ramas, la separación DTI y el límite de distribución. Se preparó el ADR de dashboard, dejando el panel actual como demo.

## Evidencia

- Suite Node: 188/188.
- Lint y build (TypeScript + Vite): PASS.
- QA comercial: 259 controles geométricos, sin errores de consola ni solicitudes fallidas; Home disclosure abre/cierra con Space.
- 18 capturas full-page actualizadas (nueve rutas a 390/1440); Home a 390 px: 5.122 → 3.387 px, reducción del 33,9 %, con 11 tarjetas conservadas.
- Revisiones focalizadas de automotive/motion están en `dist-review/phase-12b-qa-2026-12-17/`; no constituyen certificación completa de 22 familias, lector de pantalla o zoom 200 %.
- Evidencia Git confirma Phase 01 y 11B como ancestros; DTI vive en worktree independiente; `main` sin cambios.

## Aprendizaje y transferibilidad

Primero revisar y resolver la jerarquía de contenido, luego elegir compactación progresiva por familia; validar altura y disponibilidad de contenido en el mismo navegador y viewport. La regla de proteger datos/recursos con alcance de Preview ya existe en el Framework 1.1.0; no se propone duplicarla ni actualizar el Framework maestro. La evidencia de altura es local a Chromium emulado.

## Riesgos / trabajo pendiente

El push actual es inseguro en el repositorio público debido al contenido histórico de Preview privada. Hace falta un destino privado aprobado o un historial nuevo saneado que no borre ni sustituya trabajo local. La Preview desplegada sigue en `8a80c42`, no en este candidato. Requiere revisión posterior de rutas comerciales restantes, accesibilidad ampliada y métricas de rendimiento reproducibles. Production, pagos reales, mensajería, main y DNS no se tocaron.

## Propuesta al estándar maestro

No se propone ninguna modificación: la guía existente cubre seguridad, revisión de activos, diseño responsive y retrospectiva. No se sincronizan datos privados ni código de cliente.
