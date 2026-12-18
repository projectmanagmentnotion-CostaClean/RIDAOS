# Retrospectiva — Phase 12B Preview y arranque Phase 13B

## Contexto

Se necesitaba publicar para revisión una rama local cuyo historial GitHub público contenía recursos autorizados solo para Preview privada. La compilación local prebuilt fallaba en Windows y Vercel no aceptaba variables Preview acotadas a una rama aún no existente en el repositorio conectado.

## Resolución y evidencia

Se revisó el manifiesto completo de `vercel deploy --dry` y se excluyeron secretos, historial, respaldos, pruebas y evidencia interna. El empaquetado gzip se evaluó, pero agotó el tiempo de espera; la carga directa de archivos locales con build remoto creó una Preview READY protegida por SSO, sin `--prod`, `--prebuilt`, push ni promoción. Se incluyeron solo 24 WebP responsive ya aprobados, manteniendo los originales fuera del repositorio distribuido. La comprobación de navegador confirmó el carrusel automotriz y un panel administrativo visualmente más legible que continúa siendo demostrativo.

## Aprendizaje

Cuando un build local aislado no funciona, el deploy directo desde una distribución limpia puede evitar transportar historial y mantener el build en Vercel; debe revisarse su manifiesto antes de cualquier carga. La disponibilidad de variables por rama depende de que Vercel reconozca esa rama en su integración Git, por lo que conservar el alcance Preview no justifica ampliar secretos a todas las ramas.

## Límites y propuesta al framework

Pruebas, lint y build locales pasan; el contraste de gradientes, zoom real al 200% y métricas LCP/CLS/TBT aún requieren evidencia. La Preview no tiene configuración DTI QA específica de esta rama. No se propone cambio al framework maestro: las reglas existentes de distribución, secretos y QA cubren este caso. Production, pagos reales, mensajería, main, DNS y servicios QA no se modificaron.

## Continuación verificada — 2026-12-18

La Preview anterior fue reemplazada por `dpl_2n9gwJTAXNq2PM5BMrM4K3Mzq2ET`, READY con SHA `8d1ddd10cd4124d6781809b688b5a2139fca6b1f`. Se comprobó el manifiesto completo de la distribución limpia antes de subirla: 1.346 archivos, 29.889.003 bytes, cero entradas inseguras y los 24 WebP responsive autorizados; los módulos anidados de infraestructura Supabase que necesita el build se conservaron. La construcción remota de Vercel funcionó y la protección SSO del proyecto sigue activa. El panel se revisó en navegador y continúa rotulado como demostración con datos simulados; la ruta automotriz carga el taller y los recursos de vehículos. Las 189 pruebas, lint y build de 516 módulos quedaron aprobados. No se repitió la matriz completa ya aprobada.

El intento previo del archivo tar.gz no había terminado dentro del límite observado; el envío directo desde la distribución limpia con build remoto es la vía funcional verificada para esta entrega. No se subió GitHub ni se promovió un deployment. Se corrigió `.vercelignore` para excluir el directorio Supabase de distribución en la raíz sin filtrar el código fuente Supabase anidado, necesario para compilar.

Los bloqueos de salida siguen iguales: Vercel no permite acotar variables de Preview a la rama local no conectada; no se amplió el alcance de secretos. La certificación manual de contraste en fondos variables y zoom real al 200%, más mediciones reproducibles LCP/CLS/TBT y una selección del piloto operativo con datos/permisos reales, siguen pendientes. Production SHA continúa `1b21fb68d527fc73b6c15280ac0a7f0c34bcab4e`; no hubo cambios remotos a Production, `main`, DNS ni servicios de pago/QA.

## Diagnóstico adicional del laboratorio — 2026-12-18

Se comprobó el intento pendiente contra `dist` con el runner CDP ya existente: Lighthouse y Playwright no figuran en `package.json` ni son resolubles localmente; Chrome 158 y Edge 159 no completaron el inicio headless del runner. Vite Preview anunció la dirección loopback, pero el Chrome integrado devolvió `ERR_CONNECTION_TIMED_OUT` al abrirla. Se detuvo el servidor; no se añadió una dependencia ni se desactivó el aislamiento de Chromium. No hay nuevas métricas LCP/CLS/TBT que reportar. La causa inmediata ahora es una limitación de ejecución/conectividad local, no un fallo de rendimiento del sitio.

La lectura de metadatos de variables Vercel con `decrypt=false` confirma que los valores de integración DTI necesarios permanecen bajo el entorno Preview, pero están asociados a ramas anteriores y no al candidato local Phase 12B. Tampoco se reasignó el alias estable que Vercel asocia a la rama DTI. Así se conserva la separación entre la demo comercial y el entorno de prueba de pagos; la Preview actual sigue sin poder certificar llamadas DTI desde su URL única.

## Continuación verificada — Preview con archivo tar.gz — 2026-12-18

Tras el intento previo que había expirado, se completó el despliegue pedido con `vercel deploy --archive=tgz` desde una distribución limpia del commit local. El `--dry` verificó antes del envío 1.354 entradas (1.346 archivos normales y 8 directorios vacíos), 29.889.015 bytes y 145 entradas ignoradas; la revisión programática confirmó cero archivos regulares prohibidos. Vercel terminó el build remoto y creó `dpl_7r5UwGZBw4ELEfF3dE8PrTK8qNie` en estado READY con SHA `bee09d2667b3ab0083b71870396ee38f6653d952`. El proyecto continúa protegido por SSO (`all_except_custom_domains`).

La navegación real en Chrome a la URL única verificó que el panel continúa claramente en modo demo y que la página automotriz carga los recursos conceptuales y el taller, con las imágenes visibles cargadas y sin desbordamiento horizontal en el ancho observado. No se repitieron matrices aprobadas previamente. Los valores DTI de Preview siguen vinculados a ramas Git anteriores y no se ampliaron; esta Preview no certifica el recorrido DTI.

El intento tar.gz, esta vez con distribución limpia y CLI actual, completó la alternativa de build remoto que antes había agotado el tiempo. El manifiesto previo sigue siendo una condición esencial antes del envío. No hay un aprendizaje transferible nuevo: la separación de credenciales por entorno, el examen del manifiesto y la revisión QA ya están cubiertos por el framework. DDF maestro 1.2.0 se comparó con la versión adoptada 1.1.0 del proyecto; sus estándares Mobile-First no se adoptan automáticamente. No se modificaron Production, `main`, DNS, Stripe, Supabase, Brevo ni GitHub.

## Corrección Phase 13B y Preview de contraste — 2026-12-18

La observación renderizada del panel encontró un enlace de actividad de baja legibilidad: texto `#f6efe7` sobre una tarjeta `#f8fafb` (1,09:1). Se acotó la corrección al enlace dentro de la tarjeta administrativa, usando el acento ya definido `#126d78`; la relación calculada sobre la superficie es 5,76:1. El estado hover/focus también usa un tono más oscuro, elimina el brillo cinematográfico del contexto operativo y conserva la indicación de foco. La comprobación no cubre contraste sobre gradientes o imágenes, que permanece abierto.

El deployment actualizado `dpl_8d8raT7pYLESVHMQ2zQ6JSBBVTVU` quedó READY, protegido por SSO, desde el commit `7daec008d308a34196715813ff39a1a245e046a2`. Se revisó el manifiesto sin compresión antes de crear el tar.gz: 1.354 archivos, 29.889.294 bytes, cero secretos/entornos/backups/Git/root Supabase, 24 WebP autorizados y seis módulos Supabase anidados. La primera inspección halló la carpeta root Supabase y no se desplegó ese paquete; se excluyó solo en la copia de distribución, se incorporaron allí las 24 WebP optimizadas ya autorizadas y se revisó otra vez el manifiesto completo. Se movieron fuera del checkout las carpetas temporales de distribución, conservando ambas como evidencia.

`npm test` 189/189, lint normal, build y `git diff --check` pasan tras la corrección. La página automotriz se comprobó a 390 px y escritorio: imágenes responsive cargadas, una sola furgoneta en el hero, sin overflow; ambas rutas no mostraron errores de consola. No se repitió Axe ni la matriz de rutas porque el cambio fue una regla CSS localizada. No hay aprendizaje transferible nuevo: el hallazgo fue una aplicación específica del contraste AA y del aislamiento de variantes de despliegue, ya cubiertos por los estándares. El resto de puertas NO-GO se conserva en el checkpoint.

## Corrección de foco y Preview final — 2026-12-18

Una segunda inspección de teclado encontró que el contorno global lima era poco visible sobre las superficies claras del panel aunque el texto del enlace ya estuviera corregido. El panel administrativo ahora toma el token de foco azul `--ops-focus`; un enlace real confirmó `:focus-visible`, contorno sólido y relación de contraste 6,51:1 en la tarjeta clara. El texto sigue en 5,76:1.

El deployment final `dpl_FBPyRnazjwpMi1gHm6JugDTKoe84` quedó READY en Preview protegida por SSO, desde `8a089caff7771568849b6fac7a517f189479375d`. El dry-run volvió a revisar 1.354 archivos/29.889.366 bytes, cero entradas prohibidas, 24 WebP aprobados y seis módulos Supabase anidados. La comprobación de navegador mantuvo el dashboard marcado como demo, confirmó las fuentes mobile/desktop correctas para el vehículo y que no existe overflow a 390 px ni escritorio.

El último ciclo de CSS pasó 189 pruebas, lint, build y `git diff --check`. No se añade nueva dependencia, conexión de datos ni cambio de entorno. La capa sigue siendo una base visual Phase 13B; tablas reales con TanStack y componentes complejos con React Aria quedan para un flujo operativo y permisos definidos, y virtualización requiere una necesidad medida. No aparece lección transferible adicional. Los bloqueos de contraste sobre imagen/gradiente, 200% zoom, LCP/CLS/TBT estandarizados y configuración DTI QA permanecen abiertos; no se modificaron Production ni servicios remotos.

## Medición Lighthouse del build local — 2026-12-18

Lighthouse 13.9.0 pudo ejecutarse contra el build compilado tras iniciar Vite Preview en un contexto de loopback con permiso de red; la máquina de ejecución aislada no podía alcanzar el mismo puerto aunque el servidor hubiese arrancado. Home, furgonetas y DTI recibieron 96, 84 y 95 en Performance móvil, y 100 en Accessibility. La ruta de furgonetas dio LCP de 4,5 s, frente a 2,7 s en DTI; conservar el dato como medición de laboratorio e investigar la ruta antes de atribuirlo a datos reales. Las comprobaciones SEO de robots/sitemap no son válidas bajo Vite Preview porque Vercel los reescribe a una función serverless que el servidor local no ejecuta. No es una lección nueva para el DDF: documenta alcance y límites de la herramienta y del entorno local.

La repetición de furgonetas con `prefers-reduced-motion: reduce` conservó el LCP en 4,5 s; GSAP no parece explicar por sí solo el retraso. Se evita cambiar las animaciones sin una causa aislada.

La traza de Lighthouse identificó como LCP el H1, no una imagen; registró 439 KiB de transferencia, 56 solicitudes y 241 ms de scripting en el bundle compartido (74,6 KiB transferidos). La ruta carga además el módulo ProductExperiencePage, GSAP y soporte de animación. El siguiente ajuste debe medir una reducción de trabajo JS antes del primer render y conservar los fallbacks de movimiento existentes; no hay evidencia para culpar al peso de las imágenes ni eliminar movimiento de marca.

## Separación de datos CMS de la carga pública — 2026-12-18

El provider CMS global importaba, para validar claves, el repositorio de documentos con todos sus payloads. Extraer la lista pequeña de rutas y las constantes de almacenamiento conservó el contrato, pero apartó el payload del CMS del shell comercial. Build aislado: 13.2 kB menos de scripts transferidos en la ruta de furgonetas; Lighthouse LCP no cambió (4,5 s), así que el beneficio medido es de bytes y queda pendiente reducir el render delay. Browser review confirmó los 14 documentos del estudio CMS y cero errores de consola en la ruta automotriz. Es una optimización local del proyecto, no una nueva regla para el DDF.

La medición de navegación adicional en Chrome sobre la Preview de furgonetas registró DOMContentLoaded 268,2 ms, `load` 453,7 ms, 109 recursos, 86.483 B de JS, 4.758 B de CSS y 2.523.877 B de WebP según Resource Timing. Es una observación puntual del navegador y no una auditoría Lighthouse ni datos de campo. No se pudo recuperar LCP del documento ya cargado ni iniciar una instrumentación temprana: el puente CDP disponible rechazó esos comandos. CLS y TBT tampoco se midieron. Se registra esta limitación para evitar convertir tiempos de carga parciales en una afirmación de rendimiento.

Phase 13B avanzó como prototipo de design system solo para la demo administrativa: React Aria Components gestiona tres vistas con teclado y TanStack React Table aporta ordenación accesible al listado de cinco pedidos simulados. La tabla responsive conserva los filtros; la virtualización no se adoptó porque el fixture es pequeño. No se eligió un piloto de datos reales ni se conectó Supabase/DTI. El nuevo build pasó 189 pruebas, lint, TypeScript/build y `npm audit` (cero avisos). La actualización de Preview no pudo enviarse: aunque el `--dry` verificó el paquete completo, el control automático de autorización alcanzó el límite de uso. La lectura Vercel de solo consulta confirmó que sigue READY la versión anterior protegida por SSO. El navegador integrado tampoco alcanzó la Preview local en el puerto 5190. El patrón reutilizable no cambia estándares: la evidencia respalda medir la colección antes de activar virtualización, ya reflejado en el ADR.

## Phase 13B Preview follow-up — 2026-12-18

The usage-limit block expired and the previously reviewed clean distribution deployed successfully to protected Vercel Preview. Direct browser inspection confirmed the updated operations dashboard tabs switch content, the admin disclosure says demo/simulated data, and the orders page presents a semantic sortable table. This validates the routed UI and interaction without introducing real operational data. No reusable framework change emerged; the existing framework guidance already covers route-level UI verification, separation of demo data, and measured justification for virtualization. No framework PR is warranted. No Production, `main`, DNS, payment, database, mail, or GitHub changes were made.

### Current Preview state — 2026-12-18

The new archived CLI Preview deployment is READY and protected at https://ridaos-ec75w9lgy-projectmanagmentnotion-costacleans-projects.vercel.app/ (`dpl_FtLFMhDYgb9rvcWVN5NuMjAfw5kd`). It was pinned to the existing Ridaos project and built remotely from the reviewed clean distribution; no GitHub push, production target, promotion, or config change occurred. Vercel returns no Git SHA in CLI deployment metadata, so source provenance was verified against the local manifest (1,321 code/source blobs matched commit `df7abd4` plus 24 approved responsive van WebPs). The Vercel `--dry --json` manifest and CLI deployment output are preserved outside the repository alongside the distribution.

Browser checks on the latest URL: the dashboard loads; React Aria tabs switch with click and ArrowRight; orders table is semantic and sorting by order ID changes row order; the van configurator accepts M + Integral and updates the quote link. Full-site Axe, real 200% zoom, visual contrast on imagery/gradients and standardized fresh-load LCP/CLS/TBT were not measured in this focused pass. Production's latest SHA remains `1b21fb68d527fc73b6c15280ac0a7f0c34bcab4e` on `main`.

DTI QA values are configured only for Preview and two older branch scopes. This source-less CLI deployment is not branch-matched and must not be used to claim DTI QA certification. No DTI request or transaction was run, and no secret/configuration was changed.

Deployment path note: the earlier tar archive attempt on a different run stalled at Vercel account usage limits; on this resumed run the limit had cleared, and a fresh dry-run-reviewed clean archive completed with the current 66.6.0 CLI. This is already covered by Vercel CLI's documented remote deploy and dry-run behavior; no transferable DDF standard change was identified.

## Phase 13B high-zoom reflow follow-up — 2026-12-18

After the native 200%-zoom screenshot exposed clipping inside dashboard panels (the tab strip itself had already been corrected), the mobile admin layout now constrains nested grid/flex children and wraps long text. Browser verification of the deployed build at a 320 CSS px viewport showed no horizontal document overflow (`scrollWidth` and `clientWidth` both 320) and preserved mouse/ArrowRight tab switching. This confirms narrow responsive reflow; a fresh screenshot with native browser zoom at 200% remains an explicit open check. No transferable learning beyond the existing responsive reflow/zoom QA standard emerged.

The focused code change is commit `e7bfb8406bcbb77bfe29740d218edd7c2bea043d`; the reviewed archived Preview `dpl_JDWwM362NpWCsiBCz5t77mQaaJAe` is READY at https://ridaos-360lzxkpe-projectmanagmentnotion-costacleans-projects.vercel.app/, with SSO enabled. The full 189-test suite, lint, build and diff check passed. Production SHA remains `1b21fb68d527fc73b6c15280ac0a7f0c34bcab4e`; DTI QA environment scope, complex-surface contrast, and standardized LCP/CLS/TBT measurements remain release blockers.

## Focused Axe and local metric follow-up — 2026-12-18

The deployed operations dashboard was scanned with the repository's Axe 4.14.1 at WCAG 2.0/2.1/2.2 A/AA tags: zero confirmed violations, 27 passing rule groups, and 54 color-contrast items incomplete for human review. At a 242 CSS px content viewport (257 px emulated outer viewport), document width remained 242 px with no horizontal overflow; React Aria tab activation by ArrowRight worked, and the route had no captured console errors. This is focused admin QA, not a whole-site certification or a true native zoom change.

A vehicle-route warm-cache reload recorded 284.8 ms DOMContentLoaded, 398.9 ms load and approximately 17.4 kB Resource Timing transfer across 56 resource entries. LCP was unavailable; CLS entries and Long Task entries were zero. These observations are not Lighthouse or standardized TBT/LCP/CLS results. Playwright, Puppeteer and Lighthouse are absent in the current local install, and the npm registry audit request failed at DNS resolution. No framework change is suggested; the existing QA standards and limitations still apply.

## 2026-12-18 — Vercel archived Preview correction

The direct archive deployment initially failed because the distribution-only ignore entry `supabase/` also omitted the application's nested Supabase client modules. Vercel remote build logs showed TS2307 for those imports. Anchoring the entry as `/supabase/` preserved `src/infrastructure/supabase` and excluded only root migrations; the corrected dry-run confirmed six client modules, 24 approved responsive vehicle assets, and no root migration files or secrets, and the Preview completed READY. This is a repository-specific finding rather than a transferable framework change. The new Preview is SSO-protected; no production, GitHub, DNS or service configuration was changed. Branch-scoped DTI QA settings are not applied to source-less CLI deployments, so no DTI transaction was run or claimed.

A focused browser check of the refreshed preview confirmed React Aria tab progression with the right-arrow key and sorting on the semantic order table header. The table contains five explicitly simulated rows. This validates only these interactions and leaves screen-reader, native 200% zoom and contrast-on-imagery checks open; no operational records were connected. No reusable DDF learning beyond existing keyboard/accessibility verification practices was identified.

## Isolated browser QA addendum — 2026-12-18

To work around headless browser startup limits without changing project dependencies, Playwright and its Chromium shell were installed into a temporary directory outside the repository. A same-process local HTTP server served the compiled `dist`; three fresh runs across five representative routes and mobile/desktop widths (30 runs) showed zero confirmed Axe violations and zero overflow, broken images, console/page errors, or failed requests. The remaining Axe color-contrast items are explicitly incomplete and require a human review. Unthrottled LCP readings are recorded in the project checkpoint as local diagnostic observations, while previously measured Lighthouse results remain the standardized lab baseline. This is a useful recovery path when a local browser executable is blocked by its environment, but introduces no new DDF rule; security boundaries and measurement labels remain unchanged.

## Native zoom title correction — 2026-12-18

Chrome's real 200% zoom exposed clipping of a long product hero title that a 320px viewport simulation had not caught. The shared narrow-viewport product H1 now scales fluidly and can wrap long words; visual review of the protected Preview at native 200% confirmed the whole van-page title on three lines. A local Chromium check at CSS viewport widths 195–760 px measured no document overflow. This is a focused correction and a reminder that viewport proxies do not replace browser zoom review; the existing Visual QA checklist already requires both, so no DDF change or framework PR is needed. Production was unchanged.

## Focused commercial responsive follow-up — 2026-12-18

A one-pass Chromium/Axe sweep over 12 commercial product routes at 320/390/768 CSS px (36 runs) after the shared hero-title fix produced zero confirmed A/AA violations, horizontal overflow, broken images, console/page errors, or failed requests. Axe contrast checks remained incomplete on image/gradient surfaces and require human review. The evidence supports only this route/viewport slice; it does not certify full-route zoom or accessibility. No new transferable DDF rule was identified; local measurements remain clearly scoped and production was not changed.

## Preview state reconciliation — 2026-12-18

The authenticated Vercel project UI resolved deployment recency when the CLI and API paths were unavailable. It showed the archive deployment READY and project-level Vercel Authentication enabled, while QA variables remained Preview-only but branch-scoped to older branches. The source-less deployment has no Git SHA in its source view; provenance must therefore be retained from the local archive manifest and reviewed source files. No settings or credentials were changed. This is a local operational lesson, not a proposed DDF rule.

## Mobile product-flow compaction — 2026-12-18

Visual review of the rendered neon configurator found that a one-column upload timeline and repeated quote actions made mobile completion unnecessarily long. A narrow two-column timeline preserves all seven labels, widens its final odd item, and reverts to one column at 360 px; quote-only duplicate summary actions are omitted on mobile while the primary form and final quote actions stay available. Chromium confirmed no horizontal overflow at 320/390 px, zero confirmed Axe violations, and a 340 px (4.6%) full-page reduction at 390 px. Contrast checks on imagery remain incomplete. This is a project-specific design adjustment, not a new transferable framework rule.

## Preview publication attempt for mobile compaction — 2026-12-18

The locally verified UI fix was committed, but `vercel deploy --dry --archive=tgz` failed before producing a manifest because the runner could not resolve `api.vercel.com`. The attempt uploaded no files and created no deployment. The local code, Preview deployment and Production state are therefore distinct; checkpoint only verified facts and exact dependency.
