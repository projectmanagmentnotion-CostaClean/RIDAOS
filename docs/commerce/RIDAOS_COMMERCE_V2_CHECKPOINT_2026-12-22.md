# RIDAOS PRINT — Premium Commerce V2.0 checkpoint

Fecha: 2026-12-22
Framework adoptado por el proyecto: DDF 1.1.0
Worktree aislado: `feat/ridaos-commerce-v2`
Base: `261a51984a5702c61db82c4bc8375c653e6a9ed8` (candidata DTI certificada)

## Alcance preservado

- El trabajo de V2.0 empieza en una rama derivada local. No se ha publicado ni desplegado.
- El worktree existente `feat/dti-performance-lab-v1-6` conserva todos sus cambios locales; no se ha limpiado ni modificado.
- `main`, Production, DTI Only, Stripe Live, DNS, correo y campañas no se han cambiado.
- No se han incorporado datos personales, direcciones, tokens, capturas ni datos de pago como fixtures.

## Fase 0 — Diferencias y piezas reutilizables

### Referencias públicas

- [D.Franklin, ficha de producto](https://es.dfranklincreation.com/products/913-transparent-g15) y [entrega](https://es.dfranklincreation.com/pages/shipping): mantiene la información de envío/devoluciones/pago junto al producto, muestra métodos de pago compatibles y favorece venta relacionada y continuidad hacia el carrito. Se toma como referencia de claridad y fluidez, sin copiar marca, textos ni diseño.
- [adidas adiClub](https://www.adidas.es/adiclub) combina perfil, historial/actividad y recompensas con niveles. Se toma como referencia del recorrido de fidelidad; RIDAOS no adopta su economía, nombres ni reglas.
- Las compras invitadas no se deben presentar como historial de cuenta hasta que exista una asociación y acceso verificados.

### Arquitectura actual reutilizable

- Catálogo modular y configuradores: `src/catalog/`, `src/features/product-options/`, `src/pages/ProductoPegatinasPage.tsx` y `src/pages/DTFPage.tsx`.
- Precios: `src/catalog/pricing/`, `src/lib/catalogPricingAdapter.ts` y `src/features/cart/utils/cartPricing.ts`.
- Carrito persistente existente: Zustand `src/store/useCartStore.ts`, con migración DTI vigente.
- Línea y resumen de carrito: `CartLineItem`, `CartSummaryPanel`, `useCartSummary`, cálculo de envío e impuestos.
- Navegación compartida: `PremiumNavBar`, rutas públicas y compuerta de publicación `src/config/publicationPolicy.mjs`.
- Checkout DTI QA ya diferenciado y conectado a funciones DTI; conservarlo y no reconstruirlo.

### Diferencias encontradas

- No existe un carrito lateral global en la rama base.
- La pantalla completa del carrito existe, pero el flujo DTI del backend acepta una línea DTI por pedido; el checkout local/general y el contrato DTI no demuestran pedidos mixtos DTI + Sticker Lab.
- Las dos variantes de pegatinas existentes son productos de catálogo, pero no se halló un documento comercial verificable `Sticker Lab V1.1`. No cambiar precios, acabados, cantidades, tolerancias, plazos ni reglas de arte basándose en inferencias.
- Existen páginas de cuenta, historial y pedidos; V2.0 requiere validar asociación de pedidos invitados, visibilidad de archivos, estados de backend, recompra y facturación antes de extenderlas.
- No hay base aprobada para economía de RIDAOS Club. Cualquier equivalencia, nivel, caducidad o beneficio monetario permanece pendiente de aprobación comercial.
- Brevo continúa `WAITING_PROVIDER`; las plantillas y sistemas que se preparen deben permanecer sin envío y separados entre mensajes transaccionales y marketing.

## Trabajo iniciado — Fase 1

- Tokens de comercio en `src/styles/commerceTokens.css`, vinculados a los colores ya existentes.
- Carrito lateral accesible compartido en la cabecera, basado en `useCartStore`, `useCartSummary` y `CartLineItem`; mantiene los mismos cálculos y presenta líneas, archivo, estado, total, rutas al carrito completo y checkout.
- Diálogo modal nativo con cierre por Escape, foco inicial, nombre y descripción accesibles, backdrop y soporte de safe-area/reduced-motion.
- No altera precios, contratos, publicación DTI Only, lógica de pagos ni estados de producción.

## Plan de ejecución

1. **Fase 1:** completar sistema de diseño y shell de comercio compartido; mantener lenguaje visual de campaña separado de configurador/compra.
2. **Fase 2:** integrar DTI y Sticker Lab solo después de disponer de la especificación comercial V1.1; preservar precio, validación y revisión del DTI certificado.
3. **Fase 3:** ampliar carrito y checkout universal únicamente con un contrato server-side que valide productos, líneas, precios, impuestos, plazos y presupuestos; primero documentar compatibilidad y preparar migración local, sin migrar Supabase remoto.
4. **Fase 4:** auditar autenticación, pedidos y archivos; mantener invitado y cuenta coherentes sin revelar blobs ni asociar pedidos por email solamente.
5. **Fase 5:** diseñar plantillas, sin ejecutar Brevo ni activar transporte.
6. **Fase 6:** diseñar simulación auditable de puntos; dejar valores económicos y reglas en espera de aprobación.
7. **Fase 7:** pruebas integrales, responsive, accesibilidad y dispositivos físicos; no certificar sin evidencia de cada superficie y entorno.

## Verificación

- `npm ci` no terminó correctamente en el worktree aislado: npm acabó con un error interno (`Exit handler never called`) después de emitir avisos de pares. No se modificaron `package.json` ni `package-lock.json`.
- Para verificar sin resolver ni alterar dependencias, se copiaron al worktree aislado los `node_modules` ignorados del worktree DTI que usa el mismo `package-lock.json`; no se copiaron fuentes, configuración ni archivos de entorno.
- Con esa instalación local: `npm test` **144/144 PASS**, `npm run lint` **PASS**, `npm run build` **PASS** (TypeScript y Vite, 487 módulos) y `git diff --check` **PASS**.
- **PASS parcial — revisión visual local:** Chrome headless cargó la landing DTI con HTTP 200. La captura de escritorio confirmó el hero y el botón Carrito; una captura móvil estrecha confirmó el carrito y el menú juntos, con etiquetas visibles a 500 CSS px.
- **Limitación del emulador:** al solicitar una captura de 390 × 844, Chrome informó `innerWidth=500`; la imagen de 390 px estaba recortada. No se usa como prueba a 390 CSS px ni como prueba física en iPhone.
- **Pendiente visual/funcional:** no se capturó el drawer abierto, sus estados con líneas, foco/cierre mediante teclado ni se validó checkout universal o Sticker Lab. Por tanto, aún no hay signoff completo del carrito.
- Esta verificación cubre la base técnica de Fase 1; no certifica el checkout universal, Sticker Lab ni la economía de RIDAOS Club.

## Pendientes que requieren evidencia o decisión

- Recuperar la especificación comercial Sticker Lab V1.1 antes de aplicar reglas o precios.
- Documentar el contrato universal de pedidos mixtos y su validación server-side antes de diseñar cambios de esquema.
- Aprobación comercial para beneficios y economía de RIDAOS Club.
- Confirmación contractual/legal y desbloqueo del proveedor Brevo antes de llamadas externas o envío.
- Revisión visual/funcional del drawer abierto, el carrito con líneas y checkout; no desplegar hasta autorización.

## Continuidad — 2026-12-22 16:40 UTC

- **Rama/HEAD al pausar:** `feat/ridaos-commerce-v2` / `261a51984a5702c61db82c4bc8375c653e6a9ed8` (sin commit nuevo).
- **Worktree:** conserva las modificaciones listadas arriba; no se hizo reset, limpieza, push ni despliegue. El worktree DTI y el checkout principal no se tocaron.
- **Búsqueda de Sticker Lab:** repetida en los archivos del árbol Ridaos (`rg`) y en Notion por `Sticker Lab V1.1`, `especificación comercial pegatinas Sticker Lab` y `Sticker Lab`; no apareció una especificación V1.1 verificable. Los resultados generales de Notion no son evidencia de reglas de producto. Continúa bloqueada la activación/integración comercial de Sticker Lab hasta localizar el documento fuente.
- **Contrato de carrito:** la pantalla actual `src/pages/Checkout.tsx` aplica `hasOnlyOneDtiLine` en DTI Only y rechaza el checkout QA si hay una línea adicional (`rg` en el checkout). El backend DTI expone la creación específica DTI mediante `dti_create_order`; no se encontró evidencia local de un contrato server-side para órdenes mixtas DTI + Sticker Lab. No ampliar el checkout ni aceptar pagos mixtos con validación solo del cliente.
- **Revisión local de UI:** se intentó abrir `http://127.0.0.1:5173/` en Chrome; la pestaña obtuvo timeout y la comprobación HTTP local también agotó el tiempo. El servidor se detuvo. Este intento no cuenta como evidencia visual ni funcional del drawer y no cambió datos.
- **Fuentes consultadas durante esta continuidad:** objetivo adjunto; estado del worktree; código del drawer/nav/carrito/checkout y funciones DTI; DDF local `VERSION` 1.2.0, `AGENTS.md` y `knowledge/README.md`; búsqueda de páginas de Notion. DDF 1.2.0 es solo referencia, el proyecto conserva DDF 1.1.0.
- **Siguiente paso al retomar:** revisar la fuente exacta de Sticker Lab V1.1 (si está disponible) y las páginas de cuenta/Club; luego iniciar el dev server de forma verificable y revisar abrir/cerrar drawer, foco y render en viewport CSS controlado. Si el servidor local no queda accesible, no repetir intentos equivalentes: continuar con inspección y documentar el bloqueo de navegador.
- **Comprobaciones anteriores que siguen vigentes para el código sin cambios relevantes:** 144/144 tests, lint, build y `git diff --check` PASS según la evidencia previa del checkpoint. En esta continuidad no se ejecutó otra suite ni se cambió código.

## Continuidad — 2026-12-22 16:55 UTC

- **Desarrollo local nuevo:** la cuenta general ahora presenta navegación por anclas `Pedidos / Perfil / RIDAOS Club`. Se etiqueta el perfil/pedidos como demostración local; el espacio Club declara que aún no ofrece saldo, puntos ni beneficios y que requiere política aprobada y registro verificable. La rama temprana `dtiOnlyMode` conserva la página DTI de seguimiento sin el contenido nuevo.
- **Archivos de este incremento:** `src/pages/MiCuenta.tsx`, `src/App.css`, `docs/lessons/2026-12-22-commerce-account-club.md`.
- **Verificación del incremento:** `npm test` 144/144 PASS; `npm run lint` PASS; `npm run build` PASS (487 módulos); `git diff --check` PASS antes de añadir la retrospectiva, se vuelve a revisar abajo.
- **Sin cambios externos:** no se tocó QA/Supabase, Vercel, Production, main, proveedores, pagos, correo, campañas ni datos remotos. No se creó commit.
- **Pendiente visual:** el navegador local no pudo conectar con `127.0.0.1:5173` y la comprobación TCP también falló. No se declara revisado visualmente el incremento de cuenta ni el carrito.
- **Pendientes del objetivo:** especificación verificable Sticker Lab V1.1; contrato server-side para órdenes mixtas y archivos; backend real de cuenta y Club; decisión sobre economía Club; checkout universal; revisar visual/funcionalmente carrito y rutas en navegador. No alterar checkout DTI para simular pedidos mixtos.
- **Siguiente paso:** retomar desde esta rama y estado; continuar una tarea independiente de V2 que no dependa de la especificación Sticker Lab ni del navegador, y reintentar revisión de navegador solo si se identifica un mecanismo local disponible distinto del loopback que ya falló.

## Continuidad — 2026-12-22 17:05 UTC

- **Contrato universal (diseño local):** `docs/commerce/UNIVERSAL_ORDER_CONTRACT_DRAFT.md` documenta el estado observado, una forma conceptual para pedido/líneas/cotizaciones/arte/pago/fulfilment, controles de servidor e idempotencia, compatibilidad DTI y preguntas que requieren especificación. Es explícitamente borrador: no aprueba precios, reglas de cesta mixta ni esquema y no autoriza migraciones.
- **Cuenta/Club:** incremento descrito en la sección anterior; la UI general etiqueta datos demo y el Club continúa apagado sin economía inventada. La ruta DTI-only mantiene su rama existente.
- **Pruebas sobre el último código:** 144/144 PASS, lint PASS, build PASS (487 módulos) y `git diff --check` PASS.
- **Estado al continuar:** cambios permanecen sin commit en la rama `feat/ridaos-commerce-v2`, basada en `261a51984a5702c61db82c4bc8375c653e6a9ed8`. No push/deploy ni operaciones remotas.
- **Límite activo:** no hay evidencia de Sticker Lab V1.1 ni soporte técnico verificado para órdenes mixtas; tampoco se pudo revisar la UI en navegador local. Continuar con tareas independientes y no cerrar V2 ni publicar hasta resolver esos requisitos y certificar interacciones reales.

## Continuidad — 2026-12-22 17:35 UTC

- **Navegación de cuenta:** se añadió `Mi cuenta` al grupo de recursos compartido por navegación de escritorio y móvil. Enlaza a la ruta ya existente `#/mi-cuenta`; la política de publicación ya mantiene esa ruta accesible en DTI-only. Se corrigió el texto para que describa tanto cuenta como seguimiento sin prometer funciones no implementadas.
- **Notion / evidencia:** la página que estaba abierta como “Ridaos Print” contiene un plan de marketing de 2025 y no una especificación de producto. La ficha de proyecto “Ridaos Print — Ecommerce” está vacía; la base de tareas solo devolvió una entrada llamada “VIVA DTF”, sin notas de Sticker Lab. Por tanto no acredita Sticker Lab V1.1. No se modificó Notion.
- **Pruebas del código de navegación:** `npm test` 144/144 PASS; `npm run lint` PASS; `npm run build` PASS (487 módulos); `git diff --check` PASS.
- **Estado del trabajo:** cambios siguen locales en `feat/ridaos-commerce-v2`, base HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit, push ni despliegue. No se modificó Production, `main`, DTI QA ni servicios externos.
- **Pendientes para el objetivo completo:** el carrito necesita validación visual/interactiva en navegador; sigue faltando especificación Sticker Lab V1.1, contrato implementado de pedidos mixtos, account/auth backend, historial fiable de pedidos/archivos, integración Checkout universal y sistema auditable de Club. Se requiere una base comercial de Sticker Lab y decisiones de negocio de Club antes de fijar sus reglas.
- **Siguiente paso:** continuar con una parte técnica local de Commerce V2 independiente, reusar los módulos existentes y no crear rutas o datos comerciales paralelos. Reintentar UI solo si se puede verificar un servidor local accesible; no inferir PASS por build.

## Pausa solicitada — 2026-12-22 17:15 UTC

- El usuario pidió pausar y continuar después.
- **Estado autoritativo:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; sin cambios nuevos desde el checkpoint de las 17:05 UTC. El worktree mantiene los cambios locales descritos arriba, sin commit ni publicación.
- La revisión más reciente confirma que `#/mi-cuenta` ya existe en `navigationContent`, el footer y el mapa de rutas; no hace falta añadir otra entrada de navegación. La página ampliada cuenta con navegación propia para Pedidos/Perfil/Club.
- No hay servidor local escuchando en el puerto 5173. La revisión visual/funcional continúa pendiente; el intento previo de loopback terminó con timeout.
- **Retomar desde aquí:** preservar el worktree actual; no volver a crear la fundación del carrito ni repetir el suite de 144 pruebas sin cambio relevante. Seguir con una tarea independiente de Commerce V2, revisar interacciones UI cuando haya un mecanismo local verificable y mantener sin cambios DTI Only, Production, `main`, pagos, correo y campañas.

## Continuidad — 2026-12-22 17:35 UTC

- **Navegación de cuenta:** se añadió `Mi cuenta` al grupo de recursos compartido por navegación de escritorio y móvil. Enlaza a la ruta ya existente `#/mi-cuenta`; la política de publicación ya mantiene esa ruta accesible en DTI-only. El texto describe cuenta y seguimiento sin prometer funciones no implementadas.
- **Notion / evidencia:** la página que estaba abierta como “Ridaos Print” contiene un plan de marketing de 2025 y no una especificación de producto. La ficha “Ridaos Print — Ecommerce” está vacía; la base de tareas solo devolvió una entrada llamada “VIVA DTF”, sin notas de Sticker Lab. Por tanto no acredita Sticker Lab V1.1. No se modificó Notion.
- **Pruebas del código de navegación:** `npm test` 144/144 PASS; `npm run lint` PASS; `npm run build` PASS (487 módulos); `git diff --check` PASS.
- **Estado del trabajo:** cambios siguen locales en `feat/ridaos-commerce-v2`, base HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit, push ni despliegue. No se modificó Production, `main`, DTI QA ni servicios externos.
- **Pendientes para el objetivo completo:** el carrito necesita validación visual/interactiva en navegador; sigue faltando especificación Sticker Lab V1.1, contrato implementado de pedidos mixtos, account/auth backend, historial fiable de pedidos/archivos, integración de checkout universal y sistema auditable de Club.
- **Siguiente paso:** continuar con una parte técnica local independiente, reutilizar los módulos existentes y no crear rutas o datos comerciales paralelos. Reintentar UI solo si se verifica un servidor local accesible; no inferir PASS por build.

## Continuidad — 2026-12-23 10:05 UTC

- **Nueva evidencia de fuentes:** Notion “Ridaos Print” fue leída y corresponde a un plan de marketing histórico de 2025, no a una ficha de producto. La ficha “Ridaos Print — Ecommerce” está vacía; la base de tareas no contiene detalle comercial de Sticker Lab. Se mantiene la ausencia de especificación V1.1 verificable.
- **Cambio local:** se añadió el enlace “Mi cuenta” a `resourceLinks`, con icono de cuenta y texto neutral. `DesktopCommandMenu` y `MobileCommandDrawer` ya renderizan esa misma lista y aplican `isPublicationNavigationItemAllowed`. `#/mi-cuenta` ya figura en las rutas accesibles en DTI-only. No se añadió un segundo entry point a la cabecera.
- **Pruebas posteriores al cambio de navegación:** `npm test` 144/144 PASS; `npm run lint` PASS; `npm run build` PASS (487 módulos); `git diff --check` PASS.
- **Prueba visual intentada:** un proceso Vite iniciado de forma separada respondió HTTP 200 al sondeo desde PowerShell, pero Chrome controlado devolvió `ERR_CONNECTION_REFUSED`; tras la prueba ya no hay listener en el puerto 5181. El HTTP 200 local no demuestra render del navegador y no se marca como PASS visual.
- **Estado autoritativo:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, cambios en worktree sin commit, push ni despliegue. Ningún cambio remoto/Production/DNS/Stripe/Brevo.
- **Continuar:** queda trabajo real del objetivo (revisión visual, editar configuración/cantidades de forma segura, checkout multi-línea, cuenta/autenticación real, archivos privados, email experience local, Club auditable y certificación). No declarar V2 completa mientras falten requisitos y evidencias.

## Continuidad — 2026-12-23 10:25 UTC

- **Cuenta/auth audit local:** el `AuthRepository` de cliente solo declara funciones de interfaz; Supabase Auth/customer/order repositorios siguen siendo placeholders. `MiCuenta` usa stores locales demo. La sesión staff DTI y el token invitado DTI son flujos distintos y no deben convertirse en sesiones de cliente.
- **Contrato de cuenta:** se creó `docs/commerce/CUSTOMER_ACCOUNT_AUTH_DRAFT.md`, comparando contraseña, OTP email y Google; OTP queda solo como opción a evaluar porque el transporte de email está bloqueado. Define ownership, acceso a archivos y sesiones como requisitos, sin ejecutar operaciones.
- **Estado de cambios:** solo se añadió documentación de arquitectura en esta continuidad. Código permanece en los cambios locales antes enumerados y comprobados con 144/144 tests, lint, build y `git diff --check`; no se repitieron tests por cambio solo documental.
- **Pendientes:** implementación real de Auth/Customer/Order; aprobación de modalidad de identidad y proveedor; revisión legal; perfil y direcciones; ownership de invitados; seguridad de archivos; checkout multi-linea; especificación Sticker Lab V1.1; Club; revisión visual. No migrar ni habilitar integraciones remotas sin revisión y permisos específicos.

## Continuidad — 2026-12-23 10:13 UTC

- **Email Experience local:** se añadió `src/features/email-experience/marketingEmailDrafts.mjs` con dos borradores de marketing (novedades Club y cumpleaños), salida HTML/text, modo claro/oscuro, regla responsive, URL HTTPS de baja obligatoria y banderas `requiresConsent: true`, `sendable: false`. No se añade ni se invoca un transporte. Las notificaciones transaccionales DTI siguen en su módulo canónico y no se duplican ni modifican.
- **Tests nuevos:** `tests/commerceMarketingEmailDrafts.test.mjs` comprueba clasificación de marketing/no-send, baja HTTPS, render responsive y rechazo de plantillas/URLs no soportadas.
- **Verificación del cambio:** `npm test` 147/147 PASS; `npm run lint` PASS; `npm run build` PASS (487 módulos); `git diff --check` PASS antes de añadir la retrospectiva, revisar luego.
- **Alcance pendiente:** bienvenida y previews visuales de los estados transaccionales/Club aún no integrados en una UI; el alta de consentimiento real, destino de baja y aprobación legal siguen abiertos. Brevo permanece sin conectar y no se envió nada.
- **Checkpoint local:** registrar retrospectiva en `docs/lessons/2026-12-23-commerce-email-drafts.md`. No se hicieron cambios remotos ni se cambió DTI/QA/Production.

## Continuidad — 2026-12-23 10:16 UTC

- **Bienvenida de cuenta:** se añadió `src/features/email-experience/customerWelcomeDraft.mjs` y su declaración TypeScript. El borrador es transaccional, no requiere consentimiento comercial, escapa el nombre y declara `sendable: false`. No se conecta a Auth ni al transporte; la cuenta de cliente todavía es demostrativa.
- **Tests nuevos:** tres pruebas verifican categoría/no-envío, escape y recorte de controles, y marcadores responsive de modo claro/oscuro.
- **Verificación del worktree completo:** `npm test` 150/150 PASS; `npm run lint` PASS; `npm run build` PASS (487 módulos); `git diff --check` PASS.
- **Estado conservado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`. Los cambios de Commerce V2, incluidos carrito, navegación, cuenta demo, borradores y documentación, siguen locales y sin commit/push/deploy. El `git diff --stat` normal no incluye los archivos nuevos no rastreados; `git status --short` enumera todo el conjunto.
- **Sin efectos externos:** no se tocó Supabase, Vercel, Production, `main`, Stripe, Brevo, DNS, correo, campañas ni datos remotos. El transporte y las campañas siguen sin conexión.
- **Límites de verificación:** no se hizo revisión visual real en navegador; el intento previo con loopback falló y no hay nueva evidencia. El renderer de bienvenida solo se prueba por HTML/texto generado, no en Gmail/Apple Mail/Outlook.
- **Bloqueos de producto:** sigue faltando la especificación Sticker Lab V1.1; contrato server-side para órdenes mixtas y archivos; backend real de cuenta y pedidos; políticas de Club; y certificación visual/responsive. No completar precios, pago, puntos, privacidad ni mensajes operativos por inferencia.
- **Retrospectiva:** `docs/lessons/2026-12-23-commerce-email-welcome.md`, generada por el script local del framework. No hay propuesta al DDF maestro.
- **Siguiente paso al retomar:** continuar el roadmap autónomo local y consolidar la especificación de alcance; para desbloquear la implementación comercial de Sticker Lab hace falta la V1.1 aprobada. Mantener el trabajo actual intacto y no publicar hasta cerrar alcance y revisión visual.

## Continuidad — 2026-12-23 10:20 UTC

- **Revisión local de navegador:** se inició Vite de forma interactiva en el puerto 5173 y quedó confirmado `ready`. Chrome controlado no pudo conectar ni por `localhost` ni por la IP de red anunciada por Vite; ambos intentos terminaron por timeout. No hay PASS visual ni interacción y no se cambió código en respuesta. El proceso de Vite se detuvo al terminar el intento.
- **Evidencia funcional:** revisión del modelo confirma que el carrito persistido conserva metadatos de archivo, no el binario ni una referencia privada durable. Por eso no se debe simular un preview recuperable del arte desde la cesta; requiere contrato de Storage/ownership aún no implementado para Commerce V2. DTI mantiene su flujo específico.
- **Estado:** se conservan rama, HEAD y todos los cambios locales del bloque anterior. Sin commit, push, despliegue o cambios externos. Queda pendiente visual auténtico de carrito y cuenta.
- **Siguiente avance seguro:** puede continuar el trabajo de accesibilidad y arquitectura que no requiera interacción visual; para cerrar las rutas de compra mixtas siguen siendo necesarios el alcance Sticker Lab V1.1 y reglas de cotización/fulfilment aprobadas.

## Continuidad — 2026-12-23 10:20 UTC (email coverage)

- **Cobertura de email:** se añadió `docs/commerce/EMAIL_TEMPLATE_COVERAGE.md`, que mapea cada categoría del objetivo a los renderers existentes y separa presencia de plantilla, disparador operativo y entrega. Identifica la falta de una plantilla específica de recepción de archivo y evita declarar los templates DTI como envío certificado.
- **Controles documentados:** bienvenida local no enviable; marketing con consentimiento requerido, baja HTTPS obligatoria y no-send; notificaciones DTI canónicas sin duplicar; sin cambios de proveedor, outbox, transporte, cuenta ni campañas.
- **Verificación:** cambio solo documental; no se repitió la suite. La evidencia de código y suite de 150/150 de las 10:16 UTC permanece vigente porque no hubo cambio de código posterior. No hubo cambios remotos.
- **Pendiente:** comprobar los disparadores de cada plantilla solo cuando sea necesario para integrar un contrato real; no activar comunicaciones. La nueva matriz no sustituye evidencia legal ni de entrega.

## Continuidad — 2026-12-23 10:22 UTC

- **A11y carrito:** `CartDrawer.tsx` ahora expone sus líneas como una sección nombrada y anuncia de forma cortés y atómica el total reactivo para lectores de pantalla. No cambia precios, reglas de catálogo ni DTI.
- **Verificación del código actual:** `npm test` 150/150 PASS; `npm run lint` PASS; `npm run build` PASS (487 módulos). La UI sigue sin certificación visual porque Chrome no alcanzó el servidor Vite en el entorno local.
- **Retrospectiva:** `docs/lessons/2026-12-23-commerce-cart-announcements.md` creada mediante `scripts/lesson.py`.
- **Entorno y límites:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, cambios locales sin commit/publicación. Sin cambios externos; no hay pagos, campañas, envíos ni operación comercial activados.

## Continuidad — 2026-12-23 10:24 UTC

- **Área de cuenta:** se corrigieron afirmaciones de conexión operativa que no concordaban con los repositorios placeholder. La página general ahora explica que perfil, pedidos y referencias de arte son datos locales de demostración, y que no existe acceso privado de archivos. Se quitaron enlaces “Direcciones” y “Facturas” que apuntaban a la misma portada sin una función disponible; los accesos restantes enlazan rutas de muestra existentes o anclas.
- **DTI-only:** la rama temprana en `MiCuenta.tsx` no se modificó.
- **Verificación del cambio:** `npm test` 150/150 PASS; lint PASS; build PASS (487 módulos); `git diff --check` a repetir tras documentar. Las pruebas no incluyen visual/interacción en navegador.
- **Retrospectiva:** `docs/lessons/2026-12-23-commerce-account-demo-boundary.md` generada con el script local.
- **Continuidad:** worktree local, rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; sin commit/push/deploy y sin efectos remotos. Sigue faltando backend Auth/Customer/Order y visual QA.

## Continuidad — 2026-12-23 10:26 UTC

- **Historial de arte:** `HistorialArchivos.tsx` ya no promete acceso al trabajo ni enlaza todos los archivos a un detalle genérico. El título/copy describe metadatos; en modo mock muestra una advertencia de ejemplos; la pantalla declara que no ofrece descarga privada.
- **Motivo técnico:** `runtimeConfig.dataMode` resuelve a mock por defecto, y la implementación Supabase para el repositorio de arte es aún un stub que falla cerrado. No se alteró ese límite ni se creó una capa Storage paralela.
- **Verificación actual:** `npm test` 150/150 PASS; `npm run lint` PASS; `npm run build` PASS (487 módulos). No hay visual QA.
- **Retrospectiva:** `docs/lessons/2026-12-23-commerce-file-history-truth.md` generada con `scripts/lesson.py`.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`. Cambios locales, sin commit ni publicación. No tocar servicios remotos, Production, `main`, pagos ni comunicaciones.

## Continuidad — 2026-12-23 10:30 UTC

- **Sticker Lab:** se inspeccionó el catálogo y su ruta activa. Existen dos variantes, mínimo de 50/100 uds, campos de forma/material/acabado/tamaño/archivo y reglas de preprensa. Se documentó que las tablas `tiers` del catálogo no corresponden al calculador de opciones activo; ninguna de las dos fuentes se declara aprobada.
- **Arte y datos:** el workflow existente se etiqueta como mock y no ofrece Storage real. Faltan especificación V1.1, IVA/tarifa aprobados, disponibilidad y restricciones de acabados, plazos, contrato de precio server-side y ownership de archivos.
- **Artefacto:** `docs/commerce/STICKER_LAB_EXISTING_IMPLEMENTATION_AUDIT.md`; retrospectiva `docs/lessons/2026-12-23-sticker-lab-existing-pricing.md`.
- **Límite:** no se modificaron precios ni opciones, no se cambió publicación del catálogo ni se creó backend. Trabajo documental, sin repetición de pruebas.
- **Estado técnico:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; local, sin commit/push/deploy ni cambios externos.

## Continuidad — 2026-12-23 10:30 UTC (account regression tests)

- **Regresión de cuenta/arte:** se añadieron `tests/commerceAccountDemoBoundary.test.mjs` con tres checks para el aviso de datos demo, destinos disponibles y ausencia de afirmaciones de acceso privado/operativo. La suite pasa de 150 a **153/153 PASS**; lint PASS.
- **Cobertura:** verificación textual de contenido/rutas únicamente, no prueba de autenticación, RLS, Storage ni UI real. Build del código de pantalla ya había pasado en el checkpoint de las 10:26; después solo cambió el test y documentación.
- **Retrospectiva:** `docs/lessons/2026-12-23-commerce-account-history-boundary-tests.md` creada con la herramienta local del framework.
- **Estado conservado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; cambios sin commit ni publicación.

## Continuidad — 2026-12-23 10:31 UTC

- **Conectividad local:** se inició otra vez Vite con interfaz `0.0.0.0` y se intentó desde Chrome la IP `172.23.176.1` anunciada por Vite. La navegación agotó el timeout, igual que los intentos previos con localhost y la IP Wi-Fi. Se detuvo el proceso. Esto sigue siendo bloqueo del entorno de navegador, no evidencia de un defecto de render de la aplicación.
- **Resultado:** no se valida la vista; mantener pendiente la inspección visual e interacción con viewport normal/móvil. No repetir estas mismas rutas hasta disponer de una conexión local/browser distinta.
- **Worktree:** pruebas 153/153 y lint PASS en el estado actual previo a este checkpoint; sin cambios de código en este intento. Rama y HEAD permanecen iguales; no hay cambios externos.

## Continuidad — 2026-12-23 10:35 UTC

- **Carrito lateral:** se añadió un desglose que reutiliza `useCartSummary`: subtotal, método/precio y plazo de entrega, cupón cuando resuelve, parte de IVA y total. Se etiqueta como estimado hasta checkout; no se introdujo cálculo duplicado.
- **Pruebas de regresión:** `tests/commerceCartDrawerSummary.test.mjs` comprueba la dependencia del resumen común y los datos presentados. Suite total **155/155 PASS**, lint PASS, build PASS (487 módulos).
- **Limitación:** no se validó el layout en navegador ni viewport táctil porque Chrome no alcanza el servidor local; no inferir PASS visual.
- **Retrospectiva:** `docs/lessons/2026-12-23-commerce-cart-breakdown.md` creada con la herramienta local del framework.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, cambios en worktree sin commit/publicación. Sin cambios remotos, Product/Production, main, pagos o comunicaciones.

## Continuidad — 2026-12-23 10:40 UTC

- **Sticker pricing local:** se retiraron las tablas `tiers` contradictorias de `pegatina-sin-laminar` y `pegatina-laminada`; los mínimos 50/100 permanecen en la definición de configuración. Se extrajo el calculador que ya estaba en uso a `stickerPricing.mjs` + `stickerPricing.d.mts`, importado por el adapter existente.
- **Invariantes verificados:** 3 tests directos del módulo comprueban que se conservan los resultados actuales de desarrollo (48 y 122,76 € en configuraciones por defecto), los mínimos y que el resultado no declara una base IVA. Esto es **regresión de código local**, no aprobación de tarifas.
- **Suite total:** `npm test` 158/158 PASS; lint PASS; build PASS (488 módulos). Los resultados económicos deben sustituirse/revalidarse con Sticker Lab V1.1; no se creó cálculo server-side.
- **Artefactos:** `docs/commerce/STICKER_LAB_EXISTING_IMPLEMENTATION_AUDIT.md`; `tests/stickerCatalogPricingPath.test.mjs`; retrospectiva `docs/lessons/2026-12-23-sticker-price-source-unification.md`.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, cambios locales sin commit ni publicación. Ningún efecto remoto o comercial.

## Continuidad — 2026-12-23 10:44 UTC

- **Sticker Lab, coherencia de cantidades:** formulario y calculador ahora reutilizan reglas locales por variante. La básica exige múltiplos de 50 desde 50 uds; la premium, múltiplos de 100 desde 100 uds. El cálculo local rechaza fracciones, pasos inválidos y variantes desconocidas. La fórmula y resultados previos no cambiaron.
- **Verificación posterior al cambio:** `npm test` 158/158 PASS; `npm run lint` PASS; `npm run build` PASS (488 módulos); `git diff --check` PASS. Los tests del calculador cubren resultados actuales, mínimo, paso y variante desconocida.
- **Límite:** reglas y fórmula siguen siendo lógica de cliente no aprobada como tarifa ni autoridad de servidor. La especificación Sticker Lab V1.1 sigue sin localizarse.
- **Retrospectiva:** `docs/lessons/2026-12-23-sticker-quantity-rule-unification.md`, privada y local; no se propone cambio al framework maestro.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; todo continúa local, sin commit, push ni deploy. Sin cambios remotos/comerciales.

## Continuidad — 2026-12-23 10:55 UTC

- **Benchmark objetivo V2:** `docs/commerce/COMMERCE_V2_PUBLIC_BENCHMARK_2026-12-23.md` recoge patrones públicos de D.Franklin (claridad de producto, logística y ayuda junto a compra) y adidas adiClub (saldos/reglas visibles), con fuentes oficiales. No copia assets ni código y no traslada precios, beneficios ni reglas de marca.
- **Carrito universal, edición de línea:** las nuevas líneas de catálogo guardan `catalogEntryId` y opciones de formulario permitidas. Se puede volver a la ficha, editar opciones, guardar reemplazando la línea original y conservar su cantidad. Se excluyen nombre de archivo y texto de notas de la copia de opciones; si existía un arte, hay que volver a seleccionarlo y pasar otra vez por confirmación. El flujo DTI certificado no cambia. El proceso sigue siendo local y no se presenta como almacenamiento remoto.
- **Integridad de aceptación:** al editar una línea con arte, el flujo de revisión se reinicia cuando cambian opciones de configuración, y exige una nueva selección y confirmación; notas y nombre de archivo no provocan una revalidación innecesaria. El archivo temporal no se persiste ni se presenta como almacenado.
- **Pruebas del nuevo flujo:** dos tests de captura/restauración de opciones pasan; suite total **160/160 PASS**, lint PASS y build PASS (489 módulos). La interacción completa no se pudo validar visualmente en navegador.
- **Retrospectiva:** `docs/lessons/2026-12-23-cart-line-configuration-edit.md`, local; no candidata a cambio del framework maestro.
- **Estado y límite:** branch `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; cambios sin commit/push/deploy. No se tocaron Production, QA remoto, DTI V1, DNS, pagos, correo ni campañas. Faltan flujo universal server-side multi-producto, autenticación/Storage real, evidencia visual y móviles físicos.

## Continuidad — 2026-12-23 10:58 UTC

- **Ajuste de protección de arte en edición:** el componente de comprobación se reinicia al cambiar opciones de impresión durante una edición, para que una aceptación hecha sobre otra configuración no se reutilice. Cambiar solo nota o etiqueta de archivo no reinicia las comprobaciones.
- **Verificación:** suite 160/160 PASS, lint PASS, build PASS (489 módulos). `git diff --check` se vuelve a revisar al cerrar este incremento.
- **Estado conservado:** mismo branch y HEAD; sin commit ni operaciones remotas. La prueba interactiva de edición sigue pendiente por falta de navegador local alcanzable.

## Continuidad — 2026-12-23 11:03 UTC

- **Carga progresiva de la portada:** los 300 fotogramas JPEG ocupan cerca de 7 MiB en total y ya se cargan mediante ventanas limitadas alrededor del fotograma visible, no como una descarga completa inicial. En `prefers-reduced-motion` se pide solo el primer fotograma y se deja el listener de scroll sin conectar; los cambios dinámicos de la preferencia cambian el modo durante la sesión.
- **Verificación:** test de política agregado; suite 161/161 PASS, lint PASS y build PASS (489 módulos). `git diff --check` pendiente de revisión al cerrar el incremento.
- **Límite:** no se midieron Core Web Vitals ni se verificó en dispositivo real/Preview. El cambio reduce trabajo y solicitudes bajo movimiento reducido, no certifica el rendimiento final.
- **Retrospectiva:** `docs/lessons/2026-12-23-home-reduced-motion-load.md`, local; no candidata a cambio del framework maestro.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit ni publicación.

## Continuidad — 2026-12-23 (evaluación de checkout Stripe)

- **Decisión documentada:** se conserva intacto el flujo DTI existente PaymentIntent + Payment Element. Para el checkout universal futuro se evaluará Checkout Sessions + Payment Element; Express Checkout queda como opción adicional con fallback, después de contrato de pedidos server-side y pruebas reales de dominio/dispositivo.
- **Elegibilidad:** la documentación pública no acredita disponibilidad en la cuenta Ridaos. Bizum no sirve como opción universal de Express Checkout y Stripe documenta limitaciones B2B y de aprobación; no se activó ni se consultó la cuenta.
- **Artefacto:** `docs/commerce/STRIPE_CHECKOUT_METHODS_EVALUATION_2026-12-23.md`; retrospectiva local `docs/lessons/2026-12-23-stripe-checkout-methods-evaluation.md`.
- **Alcance:** solo documentación local; sin llamadas a Stripe, cambios de configuración, pagos, commits, push ni despliegue. Brevo, campañas y transporte no se modificaron.
- **Estado conservado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`. La suite 161/161, lint y build del código local siguen siendo la evidencia del último cambio de código (11:03 UTC); esta adición documental no altera código. `git diff --check` se ejecutará al cerrar este checkpoint.

## Continuidad — 2026-12-23 (sistema de diseño Commerce V2)

- **Implementación:** ampliado `src/styles/commerceTokens.css` con escalas semánticas para tipografía, layout, superficies, tamaños táctiles, foco, movimiento y capas. El carrito lateral usa tokens de display y mínimo táctil. El token de texto de apoyo evita `--ridaos-subtle`, cuyo color no alcanza AA para texto pequeño sobre grafito. Se preserva la paleta Ridaos.
- **Documentación:** `docs/commerce/RIDAOS_COMMERCE_DESIGN_SYSTEM.md` separa la estética editorial/campaña de los componentes funcionales de compra y explica límites de contraste.
- **Pruebas:** `tests/commerceDesignTokens.test.mjs` añadido; suite total **165/165 PASS**, `npm run lint` PASS, `npm run build` PASS (489 módulos), `git diff --check` PASS.
- **Límite:** cálculo automatizado de colores opacos no valida transparencias, texto sobre fotografía ni todas las páginas legacy. No hay revisión visual en navegador ni comprobación física iPhone/Android.
- **Retrospectiva:** `docs/lessons/2026-12-23-commerce-design-token-accessibility.md`, borrador local.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit, push ni despliegue. Cambios conservados en el worktree. Sin efectos remotos/comerciales.

## Continuidad — 2026-12-23 (límite de archivos en carrito local)

- **Corrección de fidelidad:** la cesta y checkout genéricos guardan opciones y metadatos/nombre, pero no suben ni persisten el objeto `File`. Los textos ya distinguen referencia de archivo de archivo real; la copia específica DTI QA permanece sin cambios.
- **Pruebas posteriores al cambio:** `npm test` **168/168 PASS**, lint PASS, build PASS (489 módulos), `git diff --check` PASS. Se añadieron tres regresiones para evitar que vuelva a afirmarse persistencia/subida en el recorrido general.
- **Retrospectiva:** `docs/lessons/2026-12-23-commerce-cart-artwork-truth.md`, borrador local.
- **Estado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit ni publicación. Backend universal de archivos/orders sigue pendiente; no se presenta la vista local como operación real.

## Continuidad — 2026-12-23 (resumen móvil para carrito general)

- **Cambio:** la barra móvil fija de total ahora se comparte con el catálogo general cuando hay líneas. DTI conserva “IVA incluido”; catálogo general muestra “TOTAL ESTIMADO”. Se reserva espacio inferior, respeta safe areas y el token de capa sticky. Carrito vacío no muestra barra.
- **Regresión:** dos tests para alcance/etiquetas, espacio inferior seguro y reduced motion. Suite **170/170 PASS**, lint PASS, build PASS (489 módulos), `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-23-commerce-mobile-cart-summary.md`, borrador local.
- **Límite:** verificación estructural/compilación; sin revisión visual en dispositivo real. No cambia cálculos de precios, checkout DTI, backend ni pagos.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit/push/deploy. Todo continúa local.

## Continuidad — 2026-12-23 (control de cantidad accesible)

- **Cambio:** el stepper universal del carrito ahora tiene grupo y acciones nombradas, anuncia la cantidad al cambiar, desactiva decremento al mínimo y usa control/valor de 44 px.
- **Pruebas posteriores al cambio:** `npm test` **172/172 PASS**, lint PASS, build PASS (489 módulos), `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-23-commerce-quantity-stepper-accessibility.md`, borrador local.
- **Límite:** no se probó con lector de pantalla ni dispositivo físico; las regresiones comprueban markup y estilos, no la interacción real.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit ni publicación. Sin cambios remotos.

## Continuidad — 2026-12-23 (paridad de total de DTI)

- **Defecto corregido:** DTI permitía mostrar y aplicar descuentos locales en resumen aunque el contrato server-side DTI no recibe cupones. El resumen podía diferir del importe calculado para pago.
- **Cambio:** añadido gate explícito de cupones al resumen compartido. Cualquier carrito que use checkout DTI excluye descuento de total, drawer y checkout, y oculta el campo. Los cupones legacy del catálogo general conservan su cálculo actual.
- **Evidencia:** suite dirigida 16/16 PASS; completa **175/175 PASS**, lint PASS, build PASS (489 módulos), `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-23-dti-coupon-total-parity.md`.
- **Límite:** no se habilita cupón para DTI. El catálogo general sigue con lógica local no autoritativa para pedido real; requiere contrato server-side.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit/publicación ni mutaciones externas.

## Continuidad — 2026-12-23 (vistas previas transaccionales Commerce)

- **Implementación:** añadido `src/features/email-experience/commerceTransactionalDrafts.mjs` + tipos para once estados generales, incluido archivo recibido. Una carcasa común admite modo claro/oscuro y móvil, escapa campos y elimina controles. Todas las salidas declaran `sendable: false`, no requieren consentimiento comercial y requieren evento de servidor para uso operativo.
- **Arquitectura:** DTI conserva sus plantillas canónicas; no se duplicó transporte, cola ni lógica de entrega. Club/birthday siguen por el renderer marketing separado y requieren consentimiento + baja. No se conectó Brevo.
- **Docs/tests:** actualizada `EMAIL_TEMPLATE_COVERAGE.md`. Suite específica de emails 10/10 PASS; suite total **179/179 PASS**, lint PASS, build PASS (489 módulos), `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-23-commerce-transaction-email-previews.md`, borrador local.
- **Límite:** no hay disparadores server-side genéricos, entrega, pruebas reales ni gate proveedor/contrato; ninguna plantilla afirma envío real.
- **Estado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit ni publicación. Supabase/Stripe/Brevo/Production inalterados.

## Continuidad — 2026-12-23 (simulación económica RIDAOS Club)

- **Implementación local:** añadido `src/features/club/clubEconomicsSimulation.mjs` con tipos en `clubEconomicsSimulation.d.mts`. Exige todos los valores de escenario, valida rangos y calcula emisión, canje esperado, coste de recompensas, coste operativo y contribución. No contiene defaults comerciales ni se importa en UI/checkout; no emite ni canjea puntos.
- **Documentación:** `docs/commerce/RIDAOS_CLUB_ECONOMIC_SIMULATION_DRAFT.md` deja explícitas las limitaciones y gates de producto. Retrospectiva `docs/lessons/2026-12-23-club-economics-simulation.md` completada; aprendizaje específico, no propuesta al framework maestro.
- **Verificación del worktree actual:** suite `npm test -- --test-reporter=dot`: **183/183 PASS**; `npm run lint`: PASS; `npm run build`: PASS (489 módulos); `git diff --check`: PASS.
- **Límites:** no se definieron equivalencias, niveles, descuentos ni caducidad; no hay ledger ni datos de clientes. El fixture de test es sintético y no una recomendación comercial. La especificación Sticker Lab V1.1 sigue sin estar disponible en las fuentes locales consultadas, por lo que su política comercial sigue pendiente.
- **Estado preservado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`. Los cambios de esta conversación y cambios previos siguen locales en el worktree, sin commit, push ni deploy. No se hicieron mutaciones remotas, pagos, correos, campañas, DNS ni cambios a Production/main.
- **Continuidad:** el objetivo Commerce V2.0 sigue activo. Pendientes mayores: especificación Sticker Lab V1.1 aprobada; contratos server-side universales para catálogo/archivos/pedidos; cuenta/Auth y ledger de Club; integraciones y gates de proveedores; revisión visual/medición CWV y pruebas físicas. Estas pruebas locales no certifican la experiencia en Preview ni dispositivos.

## Continuidad — 2026-12-23 (identidad única de líneas de catálogo)

- **Defecto corregido:** el adapter podía generar IDs duplicados si se añadían dos líneas de la misma categoría dentro del mismo milisegundo. Esto podía afectar edición, retirada y asociación de referencias de arte.
- **Cambio:** ID de línea mediante `crypto.randomUUID()` cuando existe y fallback local con sufijo de runtime. El ID de la referencia de arte se deriva del ID de línea. El código documenta que estos valores no son credenciales ni prueba de ownership.
- **Verificación:** tres nuevas pruebas; suite completa **186/186 PASS**, lint PASS, build PASS (490 módulos), `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-23-catalog-cart-unique-identities.md`, privada y local; no candidata a framework maestro.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, cambios en worktree sin commit/publicación. No se modificaron DTI, políticas comerciales, backend remoto, Production, pagos ni comunicaciones.

## Continuidad — 2026-12-26 (Sticker Lab V1.1 local)

- **Especificación recibida:** el propietario confirmó los siete packs permanentes (100/200/300/500/1.000/1.500/2.000 unidades a 45/65/80/100/180/240/280 €, IVA incluido), precio aproximado por unidad, mate o brillo sin laminar, máximo 8 × 8 cm, uso interior y las condiciones restantes. Fuente canónica: `docs/commerce/STICKER_LAB_V1_1_APPROVED_SPEC.md`.
- **Implementación:** se consolidó una sola entrada `pegatina-sin-laminar`; el configurador y el carrito comparten el calculador por packs. La ficha muestra total fijo con IVA y €/ud aproximado; se retiraron superficies exteriores/laminación de Sticker Lab y se reconciliaron los textos SEO. Se precisó el corte 18:30 Europe/Madrid y se dejó la entrega de cestas mixtas a confirmar. Se añadió el endpoint Edge de precio de solo lectura y validación de servidor al repositorio; no está desplegado ni integrado al endpoint de creación de pedidos.
- **Pruebas:** `npm test` 192/192 PASS (9 pruebas enfocadas nuevas, incluida una regresión que bloquea registrar/pagar cestas de transporte sin resolver); `npm run lint` PASS; `npm run build` PASS (491 módulos); `git diff --check` PASS. La validación completa se volvió a ejecutar después del cambio de guard del checkout.
- **Límites:** no se creó Storage real, no se subió ningún archivo, no se crearon pedidos ni pagos. La ilustración disponible está marcada como conceptual; la guía visual de línea de corte continúa pendiente. El intento de abrir Vite en Chrome y la verificación HTTP desde el entorno local no conectaron (timeout), por lo que la inspección visual no quedó verificada. No se probó en dispositivos físicos. Políticas de transporte para cestas mixtas y zonas fuera de península permanecen sin definir.
- **Retrospectiva:** `docs/lessons/2026-12-26-sticker-lab-v1-1.md`, local y privada; sin propuesta al framework maestro.
- **Estado conservado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, cambios locales sin commit, push ni deploy. No hubo mutaciones remotas, pagos, correos, campañas, DNS ni cambios en Production/main. El objetivo Commerce V2.0 sigue activo.

## Auditoría de brechas V2 — 2026-12-26

- **Checkout y pedidos:** el checkout del catálogo general sigue siendo demo local (`src/services/orderService.ts`, `src/pages/Checkout.tsx`); no tiene contrato remoto ni pago universal. El contrato `dti-orders` conserva su alcance certificado de una línea DTI. Sticker Lab valida localmente precios; el endpoint de precio no está integrado a creación de pedidos. Cestas mixtas bloquean pedido/pago mientras transporte no se cotice.
- **Cuenta y archivos:** Mi Cuenta, historial y perfil general son ejemplos locales; no existe Auth de cliente ni repositories Supabase completos para pedido/cliente. La página de archivos no ofrece acceso a Storage privado. El token invitado DTI permanece separado de una sesión de cliente.
- **RIDAOS Club:** la simulación económica es aislada y no se conecta a checkout. No existe ledger server-side con idempotencia, reversión o caducidad; política comercial no aprobada.
- **Email/marketing:** vistas previas son `sendable: false`; Brevo sigue `WAITING_PROVIDER`. Consentimiento de cliente y retirada no forman un registro persistente Commerce general. El captura opt-in DTI está gated y no se activó.
- **Calidad visual y rendimiento:** suite/lint/build son verdes, pero no hay evidencia de mediciones Core Web Vitals ni prueba física Safari/iPhone/Android. Vite informó arranque; Chrome y la verificación HTTP del entorno no consiguieron conectar en `127.0.0.1:5173`, así que no se declara revisión visual.
- **Próximos gates:** aprobar política de cesta mixta y transporte; acordar ownership invitado/cuenta, facturación particular/empresa, legal/retención y acceso privado; aprobar un contrato universal compatible con DTI antes de esquema/backend; resolver proveedor/contrato email antes de autenticar con OTP o entregar comunicaciones. Sin esos acuerdos, no se afirma que V2 esté terminada.
- **Fuente de diseño contractual:** `UNIVERSAL_ORDER_CONTRACT_DRAFT.md`, `CUSTOMER_ACCOUNT_AUTH_DRAFT.md` y `EMAIL_TEMPLATE_COVERAGE.md`. No se aplicaron migraciones, cambios remotos, proveedores, pagos ni publicaciones.

## Continuidad — 2026-12-26 (integridad de datos demo)

- **Defecto corregido:** `submitOrder` rellenaba `customer.company` copiando el nombre personal, aunque no existía entrada de empresa. Se retiró esa inferencia; el campo queda sin declarar hasta que haya datos de facturación explícitos y contrato aprobado. No se amplió la persistencia ni se añadieron datos fiscales.
- **Regresión:** prueba de límite de demostración más test de checkout; suite completa **193/193 PASS**, lint PASS, build PASS (491 módulos), `git diff --check` pendiente en cierre final.
- **Retrospectiva:** `docs/lessons/2026-12-26-no-infer-company-name.md`, local y privada; sin propuesta al framework.
- **Estado conservado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit/push/deploy. No se tocaron Production, `main`, pagos ni servicios remotos.

## Continuidad — 2026-12-26 (checkout general: facturación/entrega)

- **Preparación UX local:** se añadieron bloques de facturación particular/empresa y dirección de entrega al checkout general. Razón social e identificador fiscal se presentan sin validar formato fiscal; la entrega se oculta en recogida. Para envío, el cliente puede reutilizar la dirección de envío para facturación; para recogida, se solicitan por separado los datos de facturación. DTI no cambia.
- **Límite de datos:** el estado solo existe en memoria React. Avisos explícitos dicen que facturación/dirección no se guarda ni transmite y no se emite factura. El pedido demo no recibe estos campos; no se modificó perfil, modelo de pedido ni esquema remoto.
- **Pruebas finales:** `npm test` **196/196 PASS**; `npm run lint` PASS; `npm run build` PASS (494 módulos); `git diff --check` PASS. Git notificó posibles conversiones LF/CRLF en tres archivos, sin errores de whitespace.
- **Retrospectiva:** `docs/lessons/2026-12-26-checkout-billing-preview.md`, local/privada.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit, push ni deploy. Se preserva todo el worktree previo; Commerce V2 sigue activo.

## Continuidad — 2026-12-26 (validación de dirección compartida)

- **Cambio:** la selección entre dirección de envío y facturación ahora se resuelve en una función pura compartida. Copia únicamente línea, municipio, provincia, código postal y país, preservando nombre/razón social e identificador fiscal; cuando no se usa el envío, conserva íntegra la dirección de facturación.
- **Pruebas:** dos regresiones funcionales nuevas. Suite **198/198 PASS**, lint PASS, build PASS (494 módulos) y `git diff --check` PASS.
- **Límite:** continúa siendo un prototipo local. Los campos no se incluyen en el pedido demo; no se ha creado un contrato de pedido universal ni se han aplicado migraciones.
- **Retrospectiva:** ampliada en `docs/lessons/2026-12-26-checkout-billing-preview.md`.
- **Estado conservado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, worktree local sin commit, push ni despliegue. Sin cambios remotos.

## Continuidad — 2026-12-26 (accesibilidad de modalidad de entrega)

- **Defecto corregido:** el botón activo de envío/recogida se distinguía por clase visual, pero no exponía selección a tecnologías de asistencia.
- **Cambio:** se añadió `aria-pressed` usando el mismo estado que actualiza la clase visual. No cambia tarifas, modalidades ni selección en el store.
- **Verificación:** prueba enfocada de accesibilidad y Sticker Lab 7/7 PASS; suite completa **199/199 PASS**; lint PASS; build PASS (494 módulos); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-cart-shipping-accessibility.md`.
- **Límite:** no se probó con lector de pantalla ni dispositivo físico; no hay revisión visual nueva. Las cestas mixtas siguen bloqueadas hasta resolver transporte.
- **Estado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit, push ni despliegue; sin mutaciones remotas.

## Continuidad — 2026-12-26 (veracidad del perfil demo)

- **Defecto corregido:** el perfil general convertía el nombre de cliente en empresa por fallback y presentaba “Cliente recurrente” sin evidencia de recurrencia.
- **Cambio:** se muestra “Empresa declarada / No declarada” y “Estado del perfil / No verificado”. La etiqueta de prototipo local sigue visible.
- **Verificación:** test de límite de demostración 4/4 PASS; suite completa **199/199 PASS**; lint PASS; build PASS (494 módulos); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-account-profile-truth.md`.
- **Límite:** no existe todavía Auth ni repositorio real de clientes; no se modificaron esquemas ni se conectaron datos remotos.
- **Estado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit, push ni despliegue.

## Continuidad — 2026-12-26 (estados vacíos de área cliente)

- **Mejora:** pedidos locales de ejemplo y referencias de archivo ahora explican claramente cuando la lista está vacía, sin confundirlo con carga/error ni afirmar acceso de cliente real.
- **Pruebas:** cuenta + frontera de archivos 7/7 PASS; suite total **199/199 PASS**; lint PASS; build PASS (494 módulos); `git diff --check` PASS.
- **Límite:** no se añadió Auth, historial remoto ni descarga de Storage; no se hizo prueba visual o con lector de pantalla.
- **Retrospectiva:** `docs/lessons/2026-12-26-account-empty-states.md`.
- **Estado conservado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit, push, despliegue ni cambios remotos.

## Continuidad — 2026-12-26 (disponibilidad honesta de visuales)

- **Hallazgo:** el inventario del worktree tiene 300 cuadros de la secuencia cinematográfica (7,01 MiB en total; mayor archivo 0,09 MiB) y un SVG conceptual de Sticker Lab. Los demás `expectedPath` de producto son requisitos pendientes y no existen como archivos locales.
- **Cambio:** hero y galería ya no solicitan recursos requeridos o pendientes; el único SVG conceptual se sigue cargando y etiquetando como ilustración. Se añadió estado `available` para señalar archivos incorporados y comprobados en adelante.
- **Verificación:** prueba enfocada 2/2 PASS; suite completa **201/201 PASS**; lint PASS; build PASS (495 módulos); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-product-asset-availability.md`.
- **Límite:** no se añadieron fotografías ni se midió la red real del navegador. La dirección editorial premium sigue necesitando fotografía original aprobada o recursos de producción con derechos claros.
- **Estado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit, push o despliegue; sin mutaciones remotas.

## Continuidad — 2026-12-26 (accesibilidad del diálogo de carrito)

- **Verificación añadida:** pruebas para semántica/nombre del `<dialog>`, foco inicial en cerrar, Escape, backdrop, cierre sincronizado y estado del activador de navegación.
- **Resultado:** 4/4 pruebas enfocadas PASS; suite **203/203 PASS**; lint PASS; build PASS (495 módulos); `git diff --check` PASS.
- **Límite:** no se midió restauración real del foco ni se probó con lector de pantalla o en móvil físico. Sigue pendiente validación manual Safari/iPhone y Chrome/Android.
- **Retrospectiva:** `docs/lessons/2026-12-26-cart-drawer-dialog-accessibility.md`.
- **Estado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit, push, despliegue o cambios remotos.

## Continuidad — 2026-12-26 (ilustración conceptual DTI)

- **Cambio:** se añadió `public/assets/previews/dti/dti-innuro-concept.svg`, arte vectorial original para representar el rollo de transferencia en la ficha DTI. El hero y el requisito de asset lo registran como `mock`; el título y la descripción dicen claramente que no es fotografía ni muestra fabricada. No sustituye una fotografía real aprobada.
- **Prueba:** cobertura nueva verifica la existencia del SVG, estado conceptual y texto de aclaración. Prueba focalizada **3/3 PASS**; suite completa **204/204 PASS**; lint PASS; build PASS (**495 módulos**); `git diff --check` PASS. Solo aparecen avisos de conversión LF/CRLF en archivos existentes.
- **Retrospectiva:** `docs/lessons/2026-12-26-dti-concept-asset.md`, local/privada.
- **Estado conservado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; todo permanece local y sin commit, push, Preview ni despliegue. No se hicieron llamadas remotas ni se tocaron Production, `main`, pagos, correo o marketing.
- **Continuidad:** el objetivo Commerce V2 sigue activo. Pendientes independientes incluyen política de cesta mixta, fotografía de producción aprobada, conexión de identidad/Storage/checkout a servicios reales, certificación física móvil y las aprobaciones operativas/legales aplicables.

## Continuidad — 2026-12-26 (benchmark de experiencia y Club)

- **Análisis:** se revisaron las fichas y la página de envío de D.Franklin, y la página/ayuda pública de adiClub. Se documentó la cercanía entre precio, opciones y compra; add-ons con precio separado; preparación frente a transporte; acceso al seguimiento; y separación de saldo canjeable frente a progreso de nivel.
- **Aplicación:** se tradujeron únicamente patrones de claridad a Ridaos. No se copiaron recursos ni se adoptaron tarifas, promociones, términos, políticas de devolución, recompensas o reglas de caducidad. La cesta mixta permanece bloqueada a una decisión comercial; el Club conserva el placeholder y la simulación sin política.
- **Evidencia:** `docs/commerce/COMMERCE_BENCHMARK_NOTES_2026-12-26.md`, con fuentes y límites; retrospectiva `docs/lessons/2026-12-26-commerce-benchmark-translation.md`.
- **Estado:** análisis local; no cambió código de producto en este incremento. Objetivo V2 sigue activo y no se publicó nada.

## Continuidad — 2026-12-26 (accesibilidad de galería de producto)

- **Defecto corregido:** `ProductGalleryFrame` marcaba como oculto para tecnologías de asistencia todo el artículo, incluidos título, estado del arte y descripción.
- **Cambio:** el contenido del artículo vuelve a exponerse; únicamente la capa visual decorativa queda con `aria-hidden="true"`.
- **Verificación:** regresión estructural nueva; suite enfocada de galería/arte **4/4 PASS**; suite total **205/205 PASS**; lint PASS; build PASS (**495 módulos**); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-product-gallery-accessibility.md`.
- **Límite:** no se pudo abrir la vista local en el navegador (timeout a `127.0.0.1:5173`); la prueba de código no demuestra navegación efectiva con lector de pantalla. No se repitió el intento en este incremento.
- **Estado conservado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit, push ni despliegue. Commerce V2 permanece activo.

## Continuidad — 2026-12-26 (edición de configuración desde el carrito)

- **Defecto corregido:** la acción «Editar configuración» de una línea del carrito completo navegaba al configurador sin establecer el identificador que permite restaurar esa línea. Al guardar, el flujo no tenía estado de edición asociado.
- **Cambio:** la página del carrito llama a `beginEditingItem(item.id)` antes de navegar. El cajón ya establecía el mismo estado y se conserva. La prueba nueva cubre ambos accesos, restauración de línea y reemplazo en el configurador.
- **Verificación:** regresión enfocada actualizada **1/1 PASS**; suite completa **206/206 PASS**; lint PASS; build PASS (**495 módulos**); `git diff --check` PASS. El último ajuste posterior al suite solo amplió una aserción de test y pasó la prueba enfocada.
- **Retrospectiva:** `docs/lessons/2026-12-26-commerce-cart-line-edit.md`.
- **Límite:** no hubo validación visual porque la app local no fue accesible desde Chrome en la ejecución previa. No se repitió el intento.
- **Estado conservado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; sin commit, push ni despliegue.

## Continuidad — 2026-12-26 (cross-sell contextual de Sticker Lab)

- **Cambio:** se añadió Sticker Lab a recomendaciones del carrito completo con su ruta canónica y los precios ya aprobados: 100 uds por 45 € IVA incluido y un mínimo de 0,14 €/ud derivado del pack aprobado de 2.000 uds por 280 €. No añade descuento ni altera el checkout.
- **Control de publicación:** la recomendación pasa por la política de publicación existente y no aparece en DTI Only. Si el mismo producto ya está en la cesta, se omite para evitar duplicarlo. Las otras recomendaciones del catálogo se conservan.
- **Verificación:** pruebas de recomendación **3/3 PASS**; suite completa **209/209 PASS**; lint PASS; build PASS (**496 módulos**); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-cart-recommendation-visibility.md`.
- **Estado conservado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; cambios locales sin commit, push ni despliegue. El objetivo sigue activo.

## Continuidad — 2026-12-26 (presupuesto local sin falsa confirmación)

- **Defecto corregido:** el formulario de presupuesto cambiaba su estado local a «Solicitud recibida» y pedía nombre, email, teléfono y archivo, aunque no hay transporte ni endpoint conectado.
- **Cambio:** las configuraciones que requieren presupuesto abren el formulario con un borrador temporal en `sessionStorage`. Solo se trasladan producto, servicio y opciones estructuradas de catálogo; notas libres, archivo, nombre y contacto quedan fuera. El formulario de esta versión no solicita esos datos ni archivos, y se identifica como vista previa local no enviada.
- **Verificación:** prueba enfocada de borrador y checkout **10/10 PASS**; suite completa **213/213 PASS**; lint PASS; build PASS (**497 módulos**); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-local-quote-draft-handoff.md`.
- **Límite:** no existe todavía una API de presupuesto ni envío real; el borrador es solo una preparación local. El flujo no activa email, marketing ni operaciones comerciales.
- **Estado conservado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit, push ni despliegue.

## Continuidad — 2026-12-26 (accesibilidad de presupuesto local)

- **Cambio:** las opciones de servicio comunican su selección mediante `aria-pressed`; la vista previa local se anuncia como región de estado cortés al aparecer.
- **Verificación:** prueba enfocada **4/4 PASS**; suite completa **213/213 PASS**; lint PASS; build PASS (**497 módulos**); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-quote-preview-accessibility.md`.
- **Límite:** no hubo sesión real con lector de pantalla ni prueba física móvil.
- **Estado conservado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; todo continúa local, sin commit, push, Preview o despliegue. Commerce V2 sigue activo.

## Continuidad — 2026-12-26 (veracidad del formulario de presupuesto)

- **Defecto corregido:** la pantalla avisaba que el borrador era local, pero otras frases todavía prometían respuesta comercial y sugerían adjuntar referencias no admitidas.
- **Cambio:** hero, resumen y ayuda especifican que solo se prepara una vista local; no se transmite, no acepta archivos y no genera una propuesta.
- **Verificación:** prueba enfocada **4/4 PASS**; suite completa **213/213 PASS**; lint PASS; build PASS (**497 módulos**); `git diff --check` PASS.
- **Retrospectiva:** actualizada en `docs/lessons/2026-12-26-quote-preview-accessibility.md`.
- **Comprobación visual:** Vite indicó disponibilidad en `127.0.0.1:5173`, pero la pestaña Chrome controlada expiró al abrir esa dirección. No hay evidencia visual; se cerró el servidor local y no se repitió el intento.
- **Estado conservado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; cambios sin commit, push ni despliegue.

## Continuidad — 2026-12-26 (paridad server-side de Sticker Lab)

- **Verificación añadida:** el handler local de precios se comprueba para los siete packs aprobados, incluidos total en céntimos, IVA, precio unitario y disponibilidad de compra. También se prueba que diseños extra/adaptación sin presupuesto devuelven total final desconocido y bloquean compra directa.
- **Evidencia:** pruebas enfocadas Sticker Lab **10/10 PASS**; suite completa **215/215 PASS**; lint PASS; build PASS (**497 módulos**); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-sticker-server-pack-parity.md`.
- **Límite:** son pruebas locales del handler en memoria; no acreditan despliegue, CORS remoto, creación de pedidos ni pago. La función continúa sin desplegar.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; sin commit, push o despliegue. Commerce V2 sigue activo.

## Continuidad — 2026-12-26 (validación de metadatos de Storage)

- **Defecto corregido:** el parser de historial aceptaba fechas que no podía formatear, estados de archivo fuera del contrato y tamaños negativos.
- **Cambio:** `parseUploadStorageDto` valida fechas parseables, enum de estados y tamaño no negativo antes de normalizar el registro.
- **Verificación:** prueba enfocada **3/3 PASS**; suite completa **218/218 PASS**; lint PASS; build PASS (**497 módulos**); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-storage-upload-dto-validation.md`.
- **Límite:** no implementa acceso real ni ownership/RLS; los repositorios Supabase siguen como contratos futuros.
- **Estado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; cambios sin commit, push, migración ni despliegue.

## Continuidad — 2026-12-26 (preparación por línea en carrito universal)

- **Cambio:** carrito y checkout muestran el plazo aprobado por línea para DTI Innuro y Sticker Lab, con corte 18:30 Europe/Madrid, validación técnica/pago y transporte adicional. No se asigna un plazo a productos sin regla conocida.
- **Seguridad comercial:** no se cambia la regla de envío mixto: su coste/plazo siguen requiriendo confirmación y checkout permanece bloqueado.
- **Verificación:** pruebas enfocadas **10/10 PASS**; suite completa **222/222 PASS**; lint PASS; build PASS (**498 módulos**); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-cart-line-preparation-notices.md`.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`, sin commit, push o despliegue.

## Continuidad — 2026-12-26 (guard del enlace de baja de marketing)

- **Defecto corregido:** el renderer aceptaba cualquier URL HTTPS, aunque no estuviera en el dominio configurado ni apuntara a una ruta de baja.
- **Cambio:** valida origen HTTPS exacto y ruta `/marketing/baja` o `#/marketing/baja`; las plantillas continúan con `sendable: false`.
- **Verificación:** pruebas enfocadas de marketing/transaccional **7/7 PASS**; suite completa **222/222 PASS**; lint PASS; build PASS (**498 módulos**); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-marketing-unsubscribe-origin-guard.md`.
- **Límite:** no verifica ni persiste consentimiento, lista de exclusión o baja; no hay adapter de entrega.
- **Estado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; local, sin envío, campaña, commit o despliegue.

## Continuidad — 2026-12-26 (allowlist de configuración de Sticker Lab)

- **Defecto corregido:** la función server-side ignoraba claves de configuración desconocidas y aceptaba tipos JSON complejos para opciones numéricas/booleanas.
- **Cambio:** el handler valida una allowlist exacta de Sticker Lab V1.1 y los tipos esperados antes del cálculo. Opciones obsoletas o mal formadas fallan con 400.
- **Verificación:** pruebas enfocadas Sticker Lab **11/11 PASS**; suite completa **223/223 PASS**; lint PASS; build PASS (**498 módulos**); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-sticker-pricing-schema-guard.md`.
- **Límite:** handler local read-only; no hay creación de pedidos, revalidación transaccional ni pago, ni despliegue.
- **Estado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; sin cambios remotos.

## Continuidad — 2026-12-26 (primitivas de ledger para Club)

- **Preparación local:** `supabase/functions/_shared/clubLedgerRules.mjs` prepara deltas enteros para acumulación, canje y reversión compensatoria; valida saldo no negativo, ownership de historial por cliente, clave idempotente y reuso conflictivo.
- **Controles conservados:** no calcula equivalencias monetarias, reglas de devengo, nivel, caducidad o recompensas. No persiste, no abre transacciones, no evita carreras concurrentes sin constraint/lock de base de datos y no está conectado al storefront.
- **Verificación:** pruebas enfocadas Club **9/9 PASS**; suite completa **228/228 PASS**; lint PASS; build PASS (**498 módulos**); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-club-ledger-domain-primitives.md`.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; sin migraciones ni cambios remotos.

## Continuidad — 2026-12-26 (preflight server-side de cesta universal)

- **Preparación local:** nuevo `calculateCommerceCartPricing` compone el cálculo DTI vigente con el precio Sticker Lab canónico; valida producto/campos/IDs y devuelve desglose por línea.
- **Cierre conservador:** presupuestos pendientes o más de una línea dejan total final desconocido cuando aplica; el transporte de cestas multi-línea no se inventa. `paymentEligible` es siempre `false`; el helper no crea ni guarda pedidos.
- **Verificación:** pruebas enfocadas de preflight + DTI + Sticker **22/22 PASS**; suite completa **233/233 PASS**; lint PASS; build PASS (**498 módulos**); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-commerce-cart-pricing-preflight.md`.
- **Límite:** no resuelve ownership, validación/aceptación de arte, envío mixto, contrato de pedido, persistencia/idempotencia transaccional o pagos; no está desplegado ni conectado a UI.
- **Estado:** `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; sin mutaciones remotas.

## Continuidad — 2026-12-26 (endpoint HTTP local de pricing universal)

- **Preparación local:** se añadió `supabase/functions/commerce-cart-pricing` como superficie POST/OPTIONS read-only sobre los cálculos existentes. Limita la entrada a 16 KiB, responde `no-store`, permite CORS solo para orígenes exactos y la cabecera `apikey` del gateway, y usa `verify_jwt = false` porque solo devuelve precios públicos sin mutaciones. CORS no se considera autenticación.
- **Controles comerciales:** `paymentEligible` continúa en `false`; sin creación/persistencia de pedidos, claims, almacenamiento de arte, pago ni conexión con checkout.
- **Verificación:** pruebas del handler **4/4 PASS**; suite completa **237/237 PASS**; lint PASS; build PASS (**498 módulos**); `git diff --check` PASS con avisos normales de conversión de LF/CRLF en tres archivos existentes.
- **Retrospectiva:** `docs/lessons/2026-12-26-commerce-cart-pricing-http.md`.
- **Límites:** endpoint y configuración solo locales, no desplegados ni probados contra Supabase remoto. Faltan origins/env por entorno y validación runtime antes de despliegue. Aún no está conectado al checkout.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; worktree conserva cambios previos y nuevos, sin commit, push, migraciones o despliegue.

## Continuidad — 2026-12-26 (lectura acotada del preflight HTTP)

- **Defecto corregido:** el límite de 16 KiB se comprobaba después de leer y convertir la petición completa; cuerpos mayores podían consumirse enteros antes de responder 413.
- **Cambio:** el handler lee el stream por partes, cancela en cuanto la suma supera 16 KiB y solo entonces decodifica JSON dentro del límite.
- **Verificación:** regresión específica de cancelación **5/5 PASS**; suite completa **238/238 PASS**; lint PASS; build PASS (**498 módulos**); `git diff --check` PASS con avisos normales de CRLF en archivos existentes.
- **Retrospectiva:** actualizada en `docs/lessons/2026-12-26-commerce-cart-pricing-http.md`.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; solo trabajo local, sin conexión de checkout, despliegue o cambios remotos.

## Continuidad — 2026-12-26 (DTO de pricing y cantidad de línea)

- **Defecto corregido:** el preflight no multiplicaba por `lineQuantity`, y el carrito de DTI no conservaba ID de producto canónico para mapear el contrato compartido.
- **Cambio:** el preflight ahora valida cantidades enteras 1–10.000 y multiplica el precio unitario en céntimos. Un DTO explícito traduce carrito DTI/Sticker, omite precios locales, notas y referencias de archivo, y rechaza productos/campos no soportados.
- **Verificación:** pruebas enfocadas de helper, DTO y handler **14/14 PASS**; suite completa **242/242 PASS**; lint PASS; build PASS (**498 módulos**); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-commerce-cart-pricing-wire-dto.md`.
- **Límites:** DTO aún no conectado a una llamada de red; endpoint sigue local y sin despliegue; no crea pedidos ni pagos. Transporte mixto sigue pendiente de regla comercial.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; cambios conservados localmente.

## Continuidad — 2026-12-26 (cliente HTTP de pricing)

- **Preparación local:** se añadió un cliente que solo llama a la ruta de pricing en Supabase HTTPS o localhost, manda el DTO mínimo, no envía cookies y usa `no-store` con timeout de 10 segundos. Rechaza respuestas que no respetan el contrato read-only (`paymentEligible: false`), que no coinciden con IDs/cantidades solicitados o cuyos subtotales/envío/totales sean inconsistentes.
- **Verificación:** pruebas enfocadas de cliente/DTO/pricing **17/17 PASS**; suite completa **245/245 PASS**; lint PASS; build PASS (**498 módulos**); `git diff --check` PASS.
- **Retrospectiva:** `docs/lessons/2026-12-26-commerce-cart-pricing-client.md`.
- **Límites:** pruebas con fetch simulado únicamente; cliente aún no está conectado a UI y no se hizo llamada remota. Edge Function no desplegada ni comprobada con runtime Deno.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; sin cambios remotos.

## Continuidad — 2026-12-28 (preflight optativo conectado a checkout)

- **Cambio:** checkout genérico consulta el precio de servidor antes de guardar el cliente/demostración local solo cuando están configuradas `VITE_COMMERCE_SUPABASE_URL` y `VITE_COMMERCE_SUPABASE_ANON_KEY`, y la cesta usa únicamente DTI/Sticker Lab con recogida o envío estándar, sin cupón. El total debe ser conocido y coincidir con la vista; si no coincide o requiere presupuesto/entrega, se detiene antes del guardado. DTI mantiene su flujo QA dedicado.
- **Veracidad:** sin variables, o con catálogo, cupón o método aún no cubiertos, no se hace llamada remota y el flujo sigue claramente marcado como demostración local. Incluso una verificación del precio no crea un pedido remoto ni pago.
- **Seguridad:** cliente rechaza claves secretas/`service_role` detectables; solo envía DTO sin contacto, notas, precios locales o archivos. Variables todavía no configuradas; no se hizo petición a Supabase.
- **Verificación:** preflight+cliente **6/6 PASS**; suite **248/248 PASS**; lint PASS; build PASS (**502 módulos**); `git diff --check` PASS con avisos LF/CRLF existentes.
- **Retrospectiva:** `docs/lessons/2026-12-28-commerce-checkout-pricing-preflight.md`.
- **Pendiente:** desplegar/verificar la Edge Function y CORS en QA, configurar las dos variables públicas de Preview y validar interacción real antes de usar este gate fuera de pruebas simuladas. El endpoint no está desplegado en Production.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; worktree local, sin commit/push/deploy/migraciones.

## Continuidad — 2026-12-28 (allowlist de Supabase QA para Commerce checkout)

- **Defecto corregido:** la URL pública usada por el preflight podía apuntar a cualquier proyecto Supabase, incluso Production, si el entorno se configuraba mal.
- **Cambio:** `commerceCartPricingRuntimeConfig.mjs` solo permite el proyecto QA exacto `uzldkpnenmfjfwqfkhre.supabase.co` y localhost (`localhost`/`127.0.0.1`) con root path limpio; hosts Production u otros quedan rechazados antes de construir el cliente.
- **Verificación:** pruebas de allowlist + preflight **7/7 PASS**; suite **249/249 PASS**; lint PASS; build PASS (**503 módulos**); `git diff --check` PASS con avisos LF/CRLF existentes.
- **Retrospectiva:** actualizada en `docs/lessons/2026-12-28-commerce-checkout-pricing-preflight.md`.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; sin variables nuevas ni llamadas remotas, commit, push o deploy.

## Checkpoint de pausa — 2026-12-26

- **Objetivo activo:** RIDAOS PRINT Premium Commerce Experience V2.0, definido en el archivo de objetivo pegado; permanece incompleto y no se debe cerrar al reanudar.
- **Worktree:** `C:\Users\USUARIO\Documents\ChatGPT\Ridaos\RIDAOS_COMMERCE_V2`, rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`. Hay numerosos cambios previos del objetivo más el trabajo local descrito aquí; preservar todo, no limpiar ni resetear. Sin commit, push, merge, migración ni despliegue.
- **Último incremento:** cliente de pricing con respuesta validada contra DTO, línea, cantidad, envío y aritmética. Contrato, checkpoint y retrospectiva están guardados en `docs/commerce/UNIVERSAL_ORDER_CONTRACT_DRAFT.md`, este archivo y `docs/lessons/2026-12-26-commerce-cart-pricing-client.md`.
- **Verificación vigente:** suite **245/245 PASS**, lint PASS, build PASS (498 módulos), `git diff --check` PASS (solo avisos LF/CRLF en tres archivos existentes).
- **Pendientes para reanudar:** inspeccionar estado actual de rama/worktree; resolver integración de pricing con checkout solo después de comprobar el destino/runtime de la Edge Function y su configuración por entorno. Deno y Supabase CLI no están disponibles en esta instalación; no se hizo llamada remota. No activar pagos/correo/campañas ni alterar Production/main. El transporte mixto continúa pendiente de regla comercial aprobada.
- **Otros gates del objetivo V2:** cuenta Auth cliente y repositorios Supabase siguen como placeholders; pedidos universales/ownership, Storage y ledger persistentes no existen; plantillas/email son previews; Brevo continúa `WAITING_PROVIDER`; Club carece de reglas económicas aprobadas; validación visual y móvil física siguen pendientes.
- **Al reanudar:** continuar el mismo objetivo completo desde este estado, no repetir la suite si el código no cambió y no reiniciar fases aprobadas.

## Estado vigente — reanudación 2026-12-28

- El objetivo Commerce V2 está activo. Mantener el alcance completo de `pasted-text-1.txt`; no tomar el antiguo checkpoint de pausa como estado final.
- Rama y HEAD actuales: `feat/ridaos-commerce-v2`, `261a51984a5702c61db82c4bc8375c653e6a9ed8`. Worktree incluye cambios locales previos; conservarlos íntegros.
- Se integró en checkout el preflight optativo descrito en la sección anterior y se añadió allowlist de runtime: remoto solo Supabase QA `uzldkpnenmfjfwqfkhre.supabase.co`; localhost para desarrollo.
- Verificación actual tras estos cambios: **249/249 PASS**, lint PASS, build PASS (**503 módulos**), `git diff --check` PASS (avisos LF/CRLF existentes).
- Variables `VITE_COMMERCE_SUPABASE_URL` y `VITE_COMMERCE_SUPABASE_ANON_KEY` no configuradas ni verificadas. No se hicieron llamadas remotas; no está desplegada la Edge Function ni validado CORS/runtime Deno.
- Siguiente paso: continuar trabajo local independiente; antes de ejecutar el gate remoto, obtener evidencia del despliegue QA y origen CORS exacto. No apuntar a Production, no habilitar pagos/correo/campañas y no decidir política de cesta mixta sin regla comercial.
- No se creó commit, push, merge, migración ni despliegue.

## Continuidad — 2026-12-28 (previsualización local de plantillas transaccionales)

- **Cambio:** se añadió `#/dev/email-previews`, disponible solo cuando Vite compila en desarrollo. Permite recorrer las once plantillas transaccionales existentes con contenido ficticio, ver asunto, HTML adaptable y texto plano. El iframe usa sandbox sin permisos; la interfaz declara que no envía ni guarda mensajes.
- **Límite de publicación:** en producción la ruta no se registra y su componente se reemplaza por NotFound; no se añadió navegación pública ni integración con proveedor, Auth, outbox o pedidos.
- **Verificación:** suite completa **249/249 PASS**; lint PASS; build PASS. Revisar la salida final del build para confirmar que no incluya la pantalla interna.
- **Retrospectiva:** `docs/lessons/2026-12-28-commerce-transactional-email-previews.md`.
- **Estado:** cambios locales conservados en la rama `feat/ridaos-commerce-v2`; sin commit, push, despliegue ni acciones remotas.

## Continuidad — 2026-12-28 (cierre local de rutas de baja y acceso a archivos)

- **Marketing:** los borradores ahora solo aceptan el enlace HTTPS del origen configurado y la ruta exacta de baja con un único token opaco, acotado a 512 caracteres. Se rechazan parámetros adicionales/duplicados, destinos de redirección y rutas mezcladas. El renderer sigue `sendable: false`; no se guardan consentimientos ni se habilitan campañas.
- **Privacidad de archivos:** cuando `VITE_RIDAOS_DATA_MODE=supabase`, la pantalla de historial ya no llama al repositorio de listado, porque la identidad y el ownership servidor aún no están implementados. Informa que no consultó archivos. El modo mock conserva sus metadatos de demostración con aviso explícito.
- **Verificación:** pruebas focalizadas **6/6 PASS**; suite completa **252/252 PASS**; lint PASS; build PASS (**504 módulos**); `git diff --check` PASS con avisos LF/CRLF en tres archivos existentes. El build de producción no contiene el chunk ni el texto de la página local de email.
- **Retrospectivas:** `docs/lessons/2026-12-28-commerce-marketing-unsubscribe-url-guard.md` y `docs/lessons/2026-12-28-commerce-artwork-history-ownership-gate.md`.
- **Estado:** alcance local únicamente. No se conectaron proveedores ni se tocaron Auth, Storage, esquema, datos, transporte, campañas o servicios remotos.

## Continuidad — 2026-12-28 (checkout conserva cambios concurrentes del carrito)

- **Defecto corregido:** el checkout genérico podía completar el guardado con una cesta anterior y luego borrar líneas, método de entrega o cupón que habían cambiado mientras transcurrían validaciones asíncronas.
- **Cambio:** se captura la referencia inmutable de líneas y los valores de entrega/cupón al iniciar. Se aborta antes de crear la orden local si el carrito cambia durante el preflight o guardado de perfil. Si cambia durante la escritura, se conserva el carrito actualizado y se comunica esa condición.
- **Verificación:** pruebas unitarias del snapshot y orden de guardas, suite total **254/254 PASS**, lint PASS, build PASS y `git diff --check` PASS. Build de producción sigue sin incluir la previsualización email de desarrollo.
- **Retrospectiva:** `docs/lessons/2026-12-28-commerce-checkout-cart-snapshot.md`.
- **Límite:** aplica al checkout genérico de demostración local. No añade idempotencia remota ni reemplaza la transacción server-side que falta para pedidos universales.
- **Estado:** cambios en la rama local `feat/ridaos-commerce-v2`, sin commit, push, despliegue o escritura remota.

## Continuidad — 2026-12-28 (calculadora local de escenarios RIDAOS Club)

- **Cambio:** se añadió `#/dev/club-simulation`, una herramienta exclusiva de desarrollo que recoge seis entradas explícitas sin valores iniciales y muestra coste esperado de recompensas, coste operativo, contribución y punto de equilibrio mediante `simulateClubScenario`.
- **Límites:** la calculadora no persiste ni transmite entradas, no consulta pedidos/clientes, no cambia el panel del Club ni crea puntos/recompensas. Validaciones en español separan entradas numéricas inválidas de valores fuera de rango. En Production resuelve a NotFound y el build elimina el componente.
- **Verificación:** prueba de ruta y aislamiento añadida; suite completa **255/255 PASS**; lint PASS; build PASS (**505 módulos**); `git diff --check` PASS. Confirmé que el build no contiene texto o CSS de ninguna herramienta DEV.
- **Retrospectiva:** `docs/lessons/2026-12-28-commerce-club-scenario-calculator.md`.
- **Estado:** solo rama local; sin política, dinero o beneficio comercial preestablecidos y sin acción remota.

## Continuidad — 2026-12-28 (regla comercial de entrega mixta aprobada)

- **Decisión del propietario:** una cesta DTI + Sticker Lab paga un único envío peninsular de 5 € IVA incluido. Sale cuando estén listas todas las líneas; el transporte se suma a la preparación. La recogida permanece gratuita.
- **Implementación local:** estimador de cesta, preflight de pricing server-side, validación de respuesta y detalle local de pedidos muestran las líneas, el plazo máximo de preparación y la regla de despacho conjunto. Para productos mixtos no soportados se conserva el bloqueo de cotización.
- **Verificación:** pruebas enfocadas **39/39 PASS**; suite completa **260/260 PASS**; lint PASS; build PASS (**505 módulos**); `git diff --check` PASS, con solo avisos de conversión LF/CRLF en tres archivos existentes.
- **Límite:** el endpoint es read-only y `paymentEligible: false`; no hay contrato transaccional operativo para crear/pagar una orden mixta, ni llamada a Supabase, migración, despliegue o persistencia remota. Las vistas de historial siguen siendo demos locales.
- **Retrospectiva:** `docs/lessons/2026-12-28-commerce-mixed-shipping-policy.md`.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; se conservan todos los cambios previos, sin commit ni publicación.

## Continuidad — 2026-12-28 (checkout muestra contexto de entrega)

- **Mejora:** el resumen de checkout ahora muestra nombre, descripción y estimación del método de entrega seleccionado. En una cesta DTI + Sticker Lab explica el porte único y que el despacho espera a todas las líneas listas.
- **Prueba:** prueba de regresión nueva para el resumen; comprobación enfocada **21/21 PASS**; suite completa **261/261 PASS**; lint PASS; build PASS (**505 módulos**); `git diff --check` PASS con avisos LF/CRLF en tres archivos preexistentes.
- **Límite:** texto y estimación se derivan de la política local; no se ha probado visualmente en navegador ni conectado a pedido/pago remoto. No hubo llamada a Supabase, Stripe o Brevo.
- **Retrospectiva:** `docs/lessons/2026-12-28-checkout-shows-shipping-context.md`.
- **Estado:** cambios locales en `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; sin commit, push ni despliegue.

## Continuidad — 2026-12-28 (límite de revisión visual local)

- **Evidencia nueva:** Vite se inició correctamente en `127.0.0.1:5173`, pero el navegador controlado no pudo acceder al puerto y la ventana nativa de Chrome apareció minimizada. No se obtuvo captura ni se declaró revisión visual.
- **Cierre seguro:** se terminó el servidor iniciado; no se modificó ni navegó una pestaña de usuario.
- **Retrospectiva:** `docs/lessons/2026-12-28-commerce-checkout-visual-review-blocker.md`.
- **Estado:** queda pendiente una revisión visual desde un navegador que alcance el servidor local o desde una Preview autorizada. Esto no bloquea verificaciones locales independientes.

## Continuidad — 2026-12-28 (minimización de datos del carrito persistido)

- **Problema corregido:** el estado completo del carrito se escribía en localStorage, incluyendo nombre/tipo/tamaño de archivo, notas, brief de adaptación, consentimiento, resultado de prepress y aceptación.
- **Cambio:** versión persistida 3 con `partialize` y migración que conservan las opciones de producto permitidas, cantidades y estimaciones, y reemplazan el arte por estado pendiente. Se omite la selección temporal de edición.
- **Verificación:** pruebas del sanitizador **2/2 PASS**; suite completa **263/263 PASS**; lint PASS; build PASS (**506 módulos**); `git diff --check` PASS con avisos LF/CRLF en tres archivos preexistentes.
- **Límite:** no cifra localStorage ni implementa Storage/ownership remoto. El archivo permanece solo en memoria de la sesión; tras una recarga hay que adjuntarlo de nuevo, y el brief/consentimiento se vuelven a introducir.
- **Retrospectiva:** `docs/lessons/2026-12-28-commerce-cart-persistence-minimization.md`.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; todo continúa local, sin commit ni publicación.

## Continuidad — 2026-12-28 (allowlist numérica de campos de texto)

- **Hardening:** el sanitizador ya no guarda valores arbitrarios de campos tipo texto. Solo conserva cadenas numéricas cortas de medidas/cantidades configuradas en el catálogo, como ancho y alto; valida selecciones contra sus opciones publicadas.
- **Verificación actualizada:** helper de persistencia **3/3 PASS**; suite completa **264/264 PASS**; lint PASS; build PASS (**506 módulos**); `git diff --check` PASS con avisos LF/CRLF en tres archivos existentes.
- **Retrospectiva:** actualizada en `docs/lessons/2026-12-28-commerce-cart-persistence-minimization.md`.
- **Estado:** rama local `feat/ridaos-commerce-v2`, SHA `261a51984a5702c61db82c4bc8375c653e6a9ed8`; sin cambios remotos.

## Continuidad — 2026-12-28 (prueba de integración del sanitizer)

- **Verificación añadida:** un test asegura que el store Zustand usa versión 3 y llama al sanitizer tanto en `partialize` como al migrar estados anteriores.
- **Resultado:** suite completa **265/265 PASS**; prueba focalizada de persistencia **4/4 PASS**; lint y build de 506 módulos ya habían pasado tras el último cambio de producción; `git diff --check` PASS con avisos LF/CRLF existentes.
- **Estado:** solo test/documentación nuevos respecto a la verificación de build; la rama y el SHA no han cambiado, sin commit ni despliegue.

## Reanudación — 2026-12-28 (verificación de entrega mixta y dependencias)

- **Decisión confirmada:** para una cesta DTI Innuro + Sticker Lab se mantiene un único envío de 5 € IVA incluido y se despacha cuando estén listas todas las líneas; el transporte se suma a la preparación. El contrato de pedido local ya recoge esta política y la recogida sigue gratuita.
- **Verificación del comportamiento:** el cálculo de cliente y el preflight server-side producen el mismo total y marcan `dispatchAfterAllLinesReady`; el preflight continúa read-only y `paymentEligible: false`. Las líneas no cubiertas por esta política siguen bloqueadas para cotización.
- **Pruebas actuales:** `npm test` **265/265 PASS**, `npm run lint` PASS, `npm run build` PASS (506 módulos) y `git diff --check` PASS, con avisos LF/CRLF en tres archivos existentes. No hubo cambios de lógica de producto durante esta reanudación.
- **Dependencia:** se retiró `@supabase/supabase-js` del manifiesto y lockfile porque todavía no tiene consumidores y el detalle del aviso de auditoría del registro npm no se pudo recuperar con la conectividad disponible. No se afirma que la auditoría de dependencias esté certificada. Auth sigue sin implementación y requiere una decisión de contrato de cuenta/ownership antes de conectarse a pedidos, archivos o permisos.
- **Estado del repositorio:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; se conservaron todas las modificaciones y archivos locales previos. Sin commit, push, despliegue, migraciones ni escrituras remotas.
- **Pendientes principales:** transacción universal server-side con ownership/idempotencia; Auth y repositorios persistentes; Storage privado y acceso; ledger Club y reglas aprobadas; validación visual y móvil física; gates legales y de proveedores. Brevo permanece desactivado y `WAITING_PROVIDER`.
- **Retrospectiva:** `docs/lessons/2026-12-28-commerce-mixed-shipping-revalidation.md`.

## Continuidad — 2026-12-28 (base Auth de cliente en QA)

- **Cambio:** se implementó inicio de sesión con contraseña, lectura y suscripción de sesión, persistencia mediante Supabase JS y cierre de sesión local. La pantalla de cuenta muestra la identidad autenticada sin presentar pedidos, archivos o perfil de demo como datos remotos.
- **Límites de seguridad:** el navegador solo acepta la URL exacta de Supabase DTI QA o Supabase local, y una clave publicable/anon; nunca una clave `service_role`/`sb_secret`. La identidad autenticada conserva rol `guest`; no se infieren permisos desde `app_metadata` ni `user_metadata`. No se añadieron alta, recuperación, invitación, envío de correo, OAuth ni operaciones de pedidos.
- **Configuración remota:** no se configuró ni verificó `VITE_RIDAOS_AUTH_MODE`, URL o clave en Vercel/Supabase y no se probó una sesión QA real. El comportamiento por defecto permanece desactivado; la UI real solo aparece cuando el entorno se configura explícitamente. No hubo llamadas remotas ni cambios en Auth.
- **Dependencia:** `@supabase/supabase-js` está fijado exactamente a `2.121.0`; importación diferida para no añadir el SDK al bundle inicial. La auditoría npm online no quedó verificada por la conectividad al registro.
- **Verificación local:** suite **268/268 PASS**, lint PASS, build PASS (**553 módulos**), `git diff --check` PASS con avisos LF/CRLF en tres archivos previos. No se verificó visualmente en navegador.
- **Retrospectiva:** `docs/lessons/2026-12-28-commerce-auth-session-foundation.md`.
- **Estado:** rama `feat/ridaos-commerce-v2`, SHA base `261a51984a5702c61db82c4bc8375c653e6a9ed8`; cambios sin commit, push ni despliegue. Los pedidos universales, Storage/ownership, cuenta persistente, Club y gates de lanzamiento siguen pendientes.

## Continuidad — 2026-12-28 (archivo de arte disponible entre configurador y carrito)

- **Cambio:** Sticker Lab y productos de catálogo mantienen el objeto `File` únicamente en memoria y asociado a su línea del carrito. Quitar una línea o vaciar el carrito elimina esas referencias. La persistencia Zustand sigue excluyendo los bytes y metadatos de archivo.
- **Recarga:** el archivo no sobrevive a una recarga. Si un producto requiere archivo, checkout bloquea la línea y pide adjuntarlo otra vez, en lugar de guardar un pedido de demostración sin el arte requerido.
- **Verificación:** tres pruebas nuevas de retención/limpieza/bloqueo; suite **271/271 PASS**, lint PASS, build PASS (**554 módulos**), `git diff --check` PASS con avisos LF/CRLF en tres archivos previos.
- **Límite:** no se suben archivos a Storage, no se crea pedido universal y no se valida ownership remoto. La UI todavía no se ha probado visualmente en navegador.
- **Retrospectiva:** `docs/lessons/2026-12-28-commerce-file-session-registry.md`.
- **Estado:** solo cambios locales sobre rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; sin llamadas remotas, commit, push o despliegue.

## Continuidad — 2026-12-28 (confirmación de cesta mixta y cierre de verificaciones)

- **Decisión confirmada por el propietario:** una cesta mixta paga un único envío de 5 € IVA incluido y se despacha cuando estén listas todas las líneas. El cálculo local y el preflight read-only ya expresan esa regla; la respuesta recibida no requiere cambio comercial adicional.
- **Verificación actual:** `npm test` **272/272 PASS** (suite del código actual); `npm run lint` PASS; `npm run build` PASS (**554 módulos**); `git diff --check` PASS sin errores, con tres avisos de conversión LF/CRLF en archivos previos.
- **Límite:** el endpoint de precios sigue siendo solo de lectura y marca `paymentEligible: false`. No existe una transacción universal de pedido/pago/arte persistente; no se crearon pedidos, no se subieron archivos y no se llamaron servicios remotos.
- **Auth/archivos:** inicio de sesión QA opcional preparado en código, sin configuración remota ni sesión QA verificada. El arte requerido se conserva solo en memoria de la pestaña y debe adjuntarse de nuevo tras recarga; no hay Storage privado ni ownership remoto.
- **Retrospectivas:** `docs/lessons/2026-12-28-commerce-auth-session-foundation.md` y `docs/lessons/2026-12-28-commerce-file-session-registry.md`.
- **Estado del repositorio:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; se preservan cambios locales preexistentes y nuevos. Sin commit, push, despliegue, migraciones o escrituras remotas.
- **Framework:** este proyecto conserva su DDF fijado en **1.1.0**. La copia maestra local consultada indica 1.2.0; no se adopta esa versión sin decisión explícita del proyecto.
- **Siguiente etapa:** diseñar e implementar contrato transaccional universal server-side con idempotencia, ownership, persistencia de líneas mixtas y asociación segura de arte; después integrar Auth/Storage/Club y cerrar revisión visual y gates legales/proveedor. No presentar el checkout general como operativo hasta validar esa ruta completa.

## Continuidad — 2026-12-28 (candidato local de pedido universal)

- **Código nuevo:** se preparó `commerce-orders` con cálculo server-side de líneas, total y único envío; autenticación opcional de cuenta; token invitado derivado con HMAC a partir de clave de recuperación y secreto separado; idempotencia UUID; snapshots de pedido/líneas; endpoint CORS exacto y límites del body.
- **Cliente preparado:** `commerceOrderClient.mjs` solo apunta al proyecto QA/local, rechaza claves privilegiadas, manda un DTO de carrito allowlisted, omite cookies, admite Auth o guest recovery y valida una respuesta impaga. La utilidad genera 32 bytes aleatorios para la clave de recuperación. Sigue sin conectarse a la pantalla de checkout.
- **Límite funcional deliberado:** la nueva Edge Function permanece desactivada por defecto (`COMMERCE_ORDER_CREATION_ENABLED` no verificado/configurado). Exige versiones legales configuradas y secreto `COMMERCE_GUEST_TOKEN_SECRET`. Solo persiste estado `awaiting_artwork`/`unpaid`; nunca crea un PaymentIntent ni afirma que el arte fue subido o validado. No se conectó al frontend.
- **Esquema candidato:** `supabase/migrations/20261228120000_commerce_orders_v1.sql` agrega solo tablas Commerce separadas y RPC service-role para escritura atómica/idempotente. No toca tablas DTI. **No se aplicó** en QA ni Production.
- **Verificación local:** foco cliente/handler/pricing/contrato estático de migración **28/28 PASS**; suite completa **294/294 PASS**; lint PASS; build PASS (**554 módulos**); `git diff --check` PASS con tres avisos LF/CRLF en archivos existentes.
- **Límites de evidencia:** SQL no ejecutado ni parseado por Postgres; no hay psql, Supabase CLI, Deno o Docker instalado. No existe aún rate limit contra abuso, integración de carga/ownership de archivos, lectura autenticada del pedido, transiciones de estado ni conexión de UI. El retorno unitario no certifica despliegue o atomicidad real.
- **Retrospectiva:** `docs/lessons/2026-12-28-commerce-order-transaction-candidate.md`.
- **Estado:** rama `feat/ridaos-commerce-v2`, HEAD `261a51984a5702c61db82c4bc8375c653e6a9ed8`; archivos locales, sin commit, push ni llamada remota.
