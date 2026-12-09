# RIDAOS — Cierre técnico local Phase 06B + 07A

Actualizado: 2026-12-07

Rama: `feat/ridaos-cinematic-commerce-phase-01`

Checkpoint local vigente: `4987320` (commit local, sin push). Revalidado en esta continuación: suite 136/136, lint, TypeScript/Vite build y `git diff --check` PASS.

Base de continuación: `99a782c26b95a436092bc44de0e66e5c262a6c81`

Preview del propietario: `http://127.0.0.1:5188/` (proceso Vite Preview existente; no cerrar)

## Continuación de bloqueos reales — 2026-12-07

Checkpoint local antes de esta actualización: `f5c733f` en la rama indicada. Los datos comerciales confirmados en el último checkpoint siguen vigentes y ya están implementados en el sitio: correo `tiendaridaosprint@gmail.com`, teléfono/WhatsApp `+34625660343`, punto de recogida en Carrer d’Aragó 423, 08013 Barcelona, cita previa, franja 09:30–18:30 sin días publicados, presupuestos por correo y WhatsApp, instalación/desplazamiento según proyecto, diseño gráfico a 35 €/h + IVA con aceptación previa y rotulación/wrapping/PPF solo bajo presupuesto. Se conserva DTI-only.

Verificación adicional del gate QA: la integración Supabase identificó el proyecto `Ridaos DTI QA` (`uzldkpnenmfjfwqfkhre`) como `ACTIVE_HEALTHY`, región `eu-west-3`; el inventario devuelve funciones DTI y webhook activas. La consola de Supabase confirma que el branch principal visible está etiquetado `PRODUCTION`, y la lista de branches de desarrollo está vacía. La enumeración de proyectos conectada solo devolvió este proyecto Ridaos QA. Stripe quedó abierto en `Entorno de prueba`. Sin embargo, la integración no ofrece invocación de Edge Functions y no hay credenciales de Stripe/Supabase en el proceso ni en `.env.local`; tampoco están instalados Stripe CLI o Supabase CLI. No se consultaron filas, secretos ni configuraciones y no se ejecutó SQL ni se invocaron funciones. No crearé branches remotos porque el proveedor puede facturarlos y no hay aprobación para cambiar el entorno. La certificación E2E DTI permanece pendiente hasta disponer de una vía autorizada para generar y limpiar un pedido sintético, subir un archivo de prueba y comprobar PaymentIntent TEST, webhook, idempotencia y reintentos.

Se buscaron versiones aprobadas de documentos legales en los archivos del repositorio y mediante búsquedas específicas de Drive; no se encontró ningún documento identificable ni número de versión. La página `#/legal` aún contiene resúmenes informativos y los describe como bloques pendientes de completar; no se presenta como aviso de privacidad aprobado. Para publicar y enlazar la versión correcta hace falta la ubicación/archivo aprobado y su identificador de versión. No se inventó texto jurídico.

No apareció ningún recurso original de imagen ni fuente/permisos verificables de reseñas en esas ubicaciones. Se conserva la [hoja de producción visual](phase-07a-owner-asset-sheet.md), incluidas las 16 combinaciones de furgonetas; siguen pendientes de entrega las fotografías autorizadas y la fuente/permisos de reseñas. La lista comercial/legal/de proveedor queda limitada a: (1) archivo o enlace + versión de documentos jurídicos aprobados; (2) autorización documental de proveedor de correo, DPA, remitente autenticado, credenciales seguras y limitador compartido aprobado; (3) acceso o ejecutor autorizado para Stripe TEST/Supabase QA y ciclo sintético aislado; (4) imágenes originales y permisos; (5) ficha de Google y permiso de publicación de reseñas; (6) herramienta o sesión manual fiable para ampliar al 200 % cada ruta y correr Axe/lector de pantalla; (7) condiciones finales de servicios no DTI aún no aprobadas.

La evidencia anterior de accesibilidad y rendimiento no ha cambiado: 145/145 tests, 27 rutas revisadas mediante heurística y evidencia nativa de zoom al 200 % solo para Home; sin certificación Axe/WCAG. Las cifras Chromium de laboratorio del informe siguen describiendo el build con recursos provisionales y no constituyen datos de campo. La Release Candidate sigue `NOT_READY`. No se cambió código, configuración remota, producción, pagos, DNS o publicación en esta continuación.

## Corrección dirigida de contraste — 2026-12-07

La revisión de tokens detectó que `--ridaos-error: #c95a68` daba solo 3,87:1 sobre `#202327` en el caso más desfavorable de los cinco fondos base oscuros y se usa en texto `.field-error`. Se actualizó al coral ya presente en el sistema cinematográfico (`#ff9a91`), que alcanza entre 7,73:1 y 9,98:1 frente a esos cinco fondos. Suite: 145/145; lint y build PASS; `git diff --check` PASS. Es una corrección/medición dirigida del token de error, no una auditoría de todos los pares renderizados ni una certificación WCAG. El resto de métricas, Preview y gates externos permanece según el estado anterior.

La misma revisión elevó etiquetas secundarias (`.section-label`, `.meta-label`, `.product-status`, `.editorial-row-index`, `.file-meta`, `.metric-note`, `.status-muted`, `.premium-caption` y códigos de recursos) desde alfas bajas al token existente `--ridaos-muted`. El token alcanza 6,30:1 como mínimo entre los cinco fondos oscuros base y 5,07:1 sobre `#303337`. Se conserva el tratamiento de texto del overlay cinematográfico de Home porque está dentro de un contenedor decorativo `aria-hidden`. Suite: 145/145; lint, build y `git diff --check` PASS. La revisión sigue siendo de colores/tokens acotados; no reemplaza contraste calculado en todos los gradientes, imágenes y estados.

Evidencia Chromium: `qa-artifacts/phase-07a-2026-12-07T10-43-22-537Z/report.json` y 154 JPEG de página completa en la misma carpeta. La [matriz única por familia](phase-06b-07a-acceptance-matrix.md) consolida funcionalidad, motion, QA, accesibilidad, rendimiento, SEO y bloqueos.

## Resultado

El trabajo técnico local ejecutable de esta continuación queda cerrado. La Release Candidate sigue **NOT_READY** porque faltan la certificación de integración actual de DTI en Stripe TEST/Supabase QA y decisiones/recursos del propietario. No se realizó push, merge, despliegue, pago real ni cambio de producción.

## Aplicación

- La solicitud general de presupuesto ahora usa `localQuoteSubmissionAdapter`, una frontera inyectable para una futura integración autorizada. En esta versión el adaptador solo devuelve `local-only`: no persiste, sube ni transmite el borrador. El formulario envía únicamente servicio, detalles, medidas y nombre del archivo al adaptador; no recoge datos de contacto ni muestra un envío comercial como completado.
- Se incorporó el runner local `scripts/ridaos-cinematic-route-matrix.mjs`, que sirve únicamente el `dist` compilado mediante HTTP estático de loopback y usa Chromium/CDP con perfil temporal. Las solicitudes ajenas al host local se bloquean; la ejecución no recibió solicitudes externas.
- Se entregó [la hoja práctica de producción visual para el propietario](phase-07a-owner-asset-sheet.md), con nombres exactos, proporciones, píxeles, composición, luz, formato/peso y prompts. La tabla cubre las 16 combinaciones S/M/L/XL × básica/parcial/semi-integral/integral. Los conceptos están identificados como provisionales.
- El movimiento implementable sin recursos originales queda en CSS/GSAP existente: reveals compartidos, selector y persistencia de vans, cambio local de zona PPF y escena día/noche conceptual para neones; todos conservan estado estático con movimiento reducido. Las composiciones que necesitan fotografías reales/aprobadas (van crossfades por combinación, wrapping antes/después, storefront y pares de señalética) siguen sujetas a recursos/derechos; no se simularon como trabajos de Ridaos.

## Chromium E2E y QA visual

El informe final está marcado `QA_STATUS=COMPLETE`:

- 22 familias de página × 7 anchos CSS (320, 375, 390, 768, 1024, 1440, 1920): **154/154** renderizaciones/capturas JPEG de página completa.
- 0 casos de overflow horizontal, H1 fuera de límites o H1 ausente; 0 controles sin nombre según una heurística que respeta `aria-*`, texto y etiquetas HTML asociadas; 0 imágenes sin atributo `alt`.
- 0 excepciones JavaScript, 0 errores de consola capturados, 0 solicitudes locales fallidas/HTTP erróneas. El interceptor no observó solicitudes externas en esta matriz.
- Tab real en Home enfoca “Saltar al contenido”; los siguientes pasos conservan `:focus-visible` y contorno visible. El menú móvil se abre, recibe foco en el cierre, se cierra con Escape y devuelve el foco al disparador.
- `prefers-reduced-motion: reduce` coincide en las 154 vistas. Además, se verificó el zoom nativo de Chrome al 200 % en Home (`devicePixelRatio=2`, `innerWidth=317`, `documentWidth=309`, `bodyWidth=310`): no hubo desbordamiento horizontal tras corregir el `min-width` en anchos inferiores a 320 px. El zoom al 200 % por las demás rutas permanece pendiente; el viewport reducido del runner es solo un proxy.
- Se recorrieron las **16/16** combinaciones de vans; las 16 actualizaron selección y prefijado de propuesta, y XL/integral persistió tras recargar.
- En presupuesto, el estado vacío presenta error vinculado y `aria-invalid`; texto sintético produce “Borrador validado · no enviado”. No se adjuntó archivo, no se persistió ni se transmitió información.

La captura de página completa permitió revisar visualmente Home, DTI, vans, wrapping, PPF, neones y presupuesto en móvil; el conjunto completo de 154 capturas queda local para el propietario. Esto no sustituye la comparación de las 44 pantallas Figma ni una auditoría asistida con Axe/lector de pantalla.

## Navegación SPA repetida

- Se recorrieron las 22 rutas en tres ciclos mediante `location.hash`, sin recargar documento (mismo `performance.timeOrigin`): **66/66 transiciones** con hash y H1 esperados. Cero errores de consola, excepciones, solicitudes locales fallidas, HTTP erróneos o peticiones externas bloqueadas. Evidencia: `qa-artifacts/phase-07a-2026-12-07T11-41-36-037Z/navigation-loop-report.json`.
- Esta prueba complementa los dos tests de regresión de estabilidad del callback/contexto de artwork y la prueba de recorrido de las 22 rutas.

## Accesibilidad y herramientas

- Playwright/Axe/Lighthouse no están instalados como dependencias locales ni disponibles globalmente en este entorno. No se instalaron paquetes ni se descargó software.
- La matriz comprueba geometría, nombres básicos, foco visible, teclado y movimiento reducido, pero **no certifica WCAG 2.2 AA**: falta contraste calculado/revisado en todos los fondos, tecnología asistiva y verificación del zoom real 200 % en cada ruta. Home pasó la comprobación manual nativa de Chrome.
- Cero nombres ausentes es un control heurístico de DOM y no equivale a Axe. La vista de media anchura del runner tampoco equivale a ampliación del navegador; la evidencia de zoom nativo cubre Home únicamente.

## Rendimiento local de laboratorio

Medición repetible Chromium sobre `dist`, desktop 1440×900, 22 rutas, caché desactivada, sin throttling de red/CPU; las llamadas fuera de loopback están bloqueadas:

- LCP del observer local: media **446 ms**, máximo **596 ms** en 22 navegaciones. CLS: media **0.000**, máximo **0.0125**.
- Proxy TBT basado en Long Tasks: media/máximo **0 ms**. Es una suma diagnóstica del navegador; no es Lighthouse TBT ni INP.
- Home inicial en este entorno: 27 solicitudes locales; documento 2,661 B, JavaScript 461,970 B, CSS 152,259 B e imágenes 65,948 B codificados en la pasada observada. Las fuentes locales servidas fueron 0 B en esa navegación (no se infiere que estén descargadas).
- `dist` completo contiene aproximadamente 9.27 MB: JS 1.20 MB, CSS 221 KB, JPEG 7.36 MB, PNG 381 KB, SVG 41 KB y WOFF2 62 KB. Incluye previews/piezas que no se descargan todas en Home. No comprimir con métricas de campo inexistentes.
- Estos números describen únicamente recursos conceptuales actuales. Las imágenes finales pueden cambiar LCP y bytes de manera sustancial; repítanse después de incorporarlas.
- No se ejecutó Lighthouse; no hay Core Web Vitals de usuarios ni INP medido/estimado.

## DTI Performance Lab

- El análisis de solo lectura disponible identificó Supabase QA `Ridaos DTI QA`, saludable, con `dti_only_mode=true`, publicación solo `dti-innuro` y funciones DTI activas. No se leyeron filas de clientes ni se mutó configuración remota.
- La fuente desplegada exige Stripe `sk_test_` y rechaza `livemode=true` en PaymentIntent; el webhook exige firma y rechaza eventos de producción. Las funciones DTI, idempotencia y protección se encuentran cubiertas por tests locales.
- El flujo sintético de navegador y la suite no crean pagos/órdenes: bloquean peticiones Stripe/Supabase, y no hacen uploads.
- No se pudo verificar el modo secreto remoto ni ejecutar una orden sintética nueva con subida, PaymentIntent, webhook, repetición idempotente y reintentos. Falta acceso autorizado a Stripe TEST junto con un mecanismo de invocación aislada y verificación de la clave de función QA. No usar credenciales opacas ni pedidos retenidos.

## Presupuestos y decisión comercial

El adaptador del formulario está preparado, pero sigue `local-only`: el propietario ya confirmó correo y WhatsApp como canales de presupuestos; para envío automático por correo falta elegir y autorizar un proveedor, validar DPA/remitente, aportar credenciales seguras y aprobar el texto de privacidad correspondiente. Atención/recogida en Carrer d’Aragó 423, 08013 Barcelona con cita previa y horario 09:30–18:30 (sin días publicados), instalación/desplazamiento por proyecto, 35 €/h + IVA para diseño gráfico con aceptación previa y modalidad quote-only para rotulación/wrapping/PPF son hechos confirmados, implementados y no se vuelven a preguntar. Los avisos de pago/IVA de DTI se conservan intactos; no se publican importes ni condiciones de servicios a medida sin respaldo.

La lista única de acciones externas restantes es: (1) facilitar los documentos jurídicos aprobados con ubicación y versión, incluido el aviso de privacidad para el formulario; (2) autorizar proveedor de correo y DPA, remitente autenticado, credenciales seguras y limitador compartido; (3) facilitar un invocador y acceso verificados para Stripe TEST/Supabase QA, con autorización de crear y limpiar un pedido sintético aislado; (4) entregar fotos/plantillas originales licenciadas y aprobaciones técnicas para las 16 combinaciones de furgonetas y otros visuales; (5) entregar URL/fuente Google y permiso de publicación de reseñas; (6) habilitar la sesión/herramienta manual fiable para zoom nativo al 200 % por ruta, Axe y tecnología asistiva; (7) aprobar únicamente las especificaciones y condiciones no DTI que todavía no estén confirmadas (p. ej., modelos/zonas de cobertura y detalles de instalación). No se vuelven a preguntar canales, dirección, horario ni tarifa confirmados.

## Verificación y Release Candidate

- La suite heredada de tests/local DTI, el adaptador sin red de presupuestos y la regresión de precios de neones pasan en el cierre: **136/136**. ESLint, `tsc -b`/Vite build y `git diff --check`: PASS después de los cambios.
- `RC_STATUS=NOT_READY`. Gates restantes: DTI QA E2E seguro sobre esta rama; revisión WCAG con contraste/tecnología asistiva y zoom 200 % por ruta; activos originales/derechos; decisiones comerciales y legales. No se requiere modificar producción para completar esos gates.
- Digital Development Framework: se respetó la versión adoptada 1.1.0; se registra retrospectiva local. No se sincronizó el framework maestro.
- Producción sin cambios: **YES**. No push, merge ni despliegue.

## Continuación de auditoría local

- Base revisada: `2f4c9fd8fa26a9b57b2f2ab844ba471d99f7b6af`; matriz, retrospectiva y prueba de navegación repetida se añadieron en la continuación local del 2026-12-07.
- El recorrido repetido sobre `dist` comprobó 3 ciclos × 22 rutas = 66 transiciones con H1/hash coincidente, mismo `performance.timeOrigin` y cero errores observados. Informe: `qa-artifacts/phase-07a-2026-12-07T11-41-36-037Z/navigation-loop-report.json`.
- Verificación final tras los cambios de esta continuación: suite 136/136, ESLint, TypeScript/Vite build, `node --check` del runner y `git diff --check`.
- La matriz por familia y la retrospectiva delimitan explícitamente la cobertura manual/heurística y los bloqueos del propietario. El último commit local queda registrado en el historial Git de esta rama.

## Corrección de divulgación comercial (continuación posterior)

- La revisión del render de `#/servicios/neones` mostró un rango legacy €300–€600 y avisos genéricos de pago/IVA sin aprobación localizable en el registro de decisiones. La ficha ahora opera como presupuesto sin importe publicado, sin avisos de pago por defecto y con el plazo sujeto a revisión técnica; los detalles de instalación quedan por confirmar.
- Se corrigieron las frases residuales que aludían a un “rango base” y se añadió una regresión para impedir volver a publicar rango/condiciones genéricas en esta ruta.
- El preview local confirmó “Precio: A consultar” y “Total: A consultar”, sin el rango ni los avisos genéricos. La pregunta para el propietario se consolidó como Q-08; no se modificó DTI ni su política.
- Evidencia de código y verificación se registra en los commits locales posteriores a `3c513a9`.
- Checkpoint vigente tras corregir frases residuales de presupuesto y registrar el estado QA: `4987320` (local; sin push). La vista compilada se confirmó en Chrome en Home y en las pestañas principales DTI, furgonetas, PPF y neones; una lectura de DOM de Home encontró H1 y ancho de documento 509 px frente a viewport 524 px. Esta lectura no equivale a zoom real al 200 %.
- Revalidación de la continuación: `npm test` 136/136 PASS; `npm run lint` PASS; `npm run build` (TypeScript + Vite) PASS; `node --check scripts/ridaos-cinematic-route-matrix.mjs` y `git diff --check` PASS. No hubo cambios de código en esta revalidación.
- Límites abiertos sin nueva herramienta/autorización: el zoom nativo al 200 % está evidenciado solo en Home; Axe/Lighthouse no están instalados; la E2E transaccional DTI sigue requiriendo acceso aislado y verificación de Stripe TEST. No se hicieron llamadas remotas ni cambios en producción.

## Continuación de bloqueo comercial — 2026-12-07

- Base: `ceef48f3c0a6293371a3eb20f8b526d0514fbf2f`, rama `feat/ridaos-cinematic-commerce-phase-01`.
- Chrome recibió el Preview compilado en `http://127.0.0.1:5188/`: Home expone H1 y canales globales confirmados; Contacto expone email, teléfono, dirección, cita, horario y WhatsApp. Ningún mensaje se envió. Las pestañas principales permanecen abiertas.
- Se actualizaron el log de decisiones y checkpoint, además de los requisitos de recursos y recorridos comerciales, para quitar preguntas antiguas sobre canales, ubicación/visitas y precio público de servicios quote-only. Estas decisiones quedan como resueltas; la lista única de intervención externa aparece arriba.
- La verificación de contraste previamente terminada está en `ceef48f`; tests 145/145, lint y build pasaron tras ese cambio. Esta continuación solo modifica documentación. `git diff --check` volvió a pasar; no se repitió la suite sin cambio de código.
- No se modificaron Production, QA remoto, DNS ni pagos. No hubo push, merge ni despliegue. Release Candidate continúa NOT_READY por gates externos documentados.

## Corrección de navegación por teclado — 2026-12-07

- Base: `5fc28ef2d91e95fe9d7fab1918b3e9460307babc`. Chrome reveló que el enlace de salto (`href="#main-content"`) se interpretaba como una ruta desconocida en el hash router.
- El manejador compartido ahora previene la navegación hash y desplaza/enfoca el `main-content` existente. La prueba real sobre `#/contacto` confirmó que Tab deja visible y enfoca el enlace; Enter mantiene la URL de Contacto, enfoca el contenido principal y no muestra NotFound.
- Se añadieron dos pruebas unitarias para el helper de foco/scroll y el caso de destino ausente. Suite: **147/147**; `npm run lint`, `npm run build` (TypeScript + Vite) y `git diff --check`: PASS. La Preview del build actualizado quedó abierta en la pestaña Contacto.
- Playwright, Axe y Lighthouse no están disponibles en las dependencias/CLI locales. El shell ordinario denegó sockets de loopback; se permitió ejecutar el runner CDP local acotado y con bloqueo de red externa. El informe dirigido cubre 22 rutas × 2 anchos, sin capturas. Esto no sustituye la auditoría pendiente de Axe, zoom real por ruta ni tecnología asistiva.
- Esta corrección no altera el estado de producción, QA remoto, pagos, DNS o publicación. RC sigue NOT_READY.

## Continuación 07B — ficha de Google, borrador legal y presupuesto — 2026-12-09

- **Base local:** `2d1d300`, rama `feat/ridaos-cinematic-commerce-phase-01`. Se conserva íntegro el conjunto de archivos de trabajo no relacionados; no se limpiaron artefactos previos.
- **Google Maps:** búsqueda visible verificó la ficha “Ridao's Print - Rotulación de Vehículos, Wrapping, Vinilado y Letreros Publicitarios en Barcelona” en Carrer d’Aragó 423, Eixample, 08013 Barcelona. El propietario autorizó mostrar reseñas auténticas. Se implementa un enlace directo a la fuente; no se copian ratings, textos o fotos ni se alojan fuera de Google. No se usó la ficha de Blanes ni agregadores.
- **Documentos legales:** las búsquedas de documentos en Drive para privacidad/aviso legal y condiciones devolvieron cero resultados; la revisión local encontró los bloques informativos pendientes de `#/legal`. Se creó [borrador jurídico interno para revisión](legal-review-draft-2026-12-09.md), con identidad societaria, bases, plazos, proveedores y condiciones por completar. No se publica ni reemplaza contenido aprobado.
- **Presupuesto/correo:** el repositorio ya contiene `api/quote-submissions.mjs`; sus pruebas acreditan validación, origen exacto, consentimiento versionado, escape HTML, honeypot, límite de payload, rate limit, clave idempotente y respuesta sandbox sin entrega. Sigue desconectado del formulario, exige un rate limit compartido aprobado y falla cerrado si faltan aprobaciones de privacidad/proveedor/DPA/remitente/configuración. El adaptador web continúa `local-only`. No se enviaron correos ni se cargaron archivos. Brevo no está activado y no se añadió credencial.
- **CORS/DTI QA:** la consulta de logs de `function_edge_logs` no mostró eventos coincidentes recientes en la ventana predeterminada. Eso no prueba que `DTI_ALLOWED_ORIGIN_EXTRA` se haya actualizado; se mantiene pendiente confirmar el ajuste solicitado por el propietario o verificar OPTIONS sin escritura desde el origen Preview. No se creó pedido ni se inició pago/upload/webhook.
- **Verificación local:** tras el enlace de Google y su prueba: `npm test` 147/147 PASS; `npm run lint` PASS; `npm run build` (TypeScript + Vite) PASS. El primer build falló porque la declaración TypeScript de `businessContact` no incluía la URL pública; tras añadir el campo, la siguiente ejecución pasó. `git diff --check` pendiente de revisión final. Los 154 captures y QA transversal previa no se repitieron.
- **Pendientes RC:** DTI QA E2E sin certificar; faltan confirmación CORS y vía de invocación aislada. Axe/lector de pantalla y zoom 200 % por rutas no disponibles en esta sesión. Las fotos reales/licencias y las 16 combinaciones de furgoneta siguen en la hoja de entrega. Documentos jurídicos esperan datos/revisión del titular. El correo se mantiene desconectado y no envía. `RC_STATUS=NOT_READY`; Production sigue sin cambios.

## Regresión del enlace de salto en el build — 2026-12-07

- Se extendió `scripts/ridaos-cinematic-route-matrix.mjs` con `--skip-link-only`, que inicia Chrome headless sobre `dist` mediante servidor estático temporal de loopback, intercepta la red externa y no genera capturas.
- `SKIP_LINK_REGRESSION_STATUS=PASS`: 22 familias, viewports 390/1440, 44/44 casos; cero fallos de foco, contorno sólido de 2 px, hash o ruta NotFound. Reporte: `qa-artifacts/phase-07a-2026-12-07T17-01-07-153Z/skip-link-regression-report.json` con `branchCommitHint=7aff5f6`.
- `node --check scripts/ridaos-cinematic-route-matrix.mjs`, `npm run lint` y `git diff --check`: PASS. El cambio del harness y su reporte se guardan en un commit local trazable.

## Continuación de auditoría de foco — 2026-12-07

- Checkpoint local: `34c3ef0` en `feat/ridaos-cinematic-commerce-phase-01`; árbol de trabajo rastreado limpio al iniciar esta actualización. El commit anterior incluye la regresión del enlace de salto en 22 familias y 2 anchos (44 casos).
- Se abrió Contacto en la Preview local de Chrome y se confirmó que muestra dirección, horario confirmado, correo, teléfono, enlace a WhatsApp y la nota de cita previa. La URL activa fue `http://127.0.0.1:5188/#/contacto`.
- La interfaz nativa de Chrome mostró 200 % en la pestaña local `http://127.0.0.1:5188/#/contacto`; la captura del tramo visible no mostró desbordamiento horizontal. Después se restauró el zoom de la Preview a 100 %. Sumada a la evidencia previa de Home, ahora hay comprobación visual nativa de 200 % en dos páginas, sin certificar las demás rutas ni el reflow completo.
- No se modificó código ni se repitieron las 147 pruebas: este seguimiento no cambió la aplicación. La certificación completa de zoom por familia, Axe/Lighthouse y tecnología asistiva permanece abierta. Preview en `http://127.0.0.1:5188/`; Production y servicios remotos sin cambios.
