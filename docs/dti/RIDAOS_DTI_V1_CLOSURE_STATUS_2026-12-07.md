# RIDAOS PRINT DTI V1 — cierre y gates de lanzamiento

Fecha: 2026-12-07
Rama: `feat/dti-performance-lab-v1-6`
SHA base revisado: `89a7622253cb5cd9ad55efe27d2fcbdef38d9581`
Supabase: QA `uzldkpnenmfjfwqfkhre`
Estado: candidata en preparación; **no equivale a aprobación de lanzamiento**.

## A. Privacidad, proveedor y documentación

- El propietario declara que la asesoría aprobó el DPA de Brevo y la matriz completa de conservación/bases jurídicas (07-12-2026). En el repositorio y la cuenta consultada no se encontró copia contractual/versionada, entidad firmante, fecha de aceptación ni evidencia de aprobación de la matriz. Estado registrable: **APROBACIÓN DECLARADA — EVIDENCIA PENDIENTE**. No aceptar términos ni activar tratamiento.
- La cuenta Brevo compartida está autorizada por el propietario; la ficha disponible muestra Plan Free (300 mensajes/día, un usuario). La separación actual entre proyectos es lógica. No se verificó subcuenta o aislamiento legal/de datos y no se reutilizarán claves full-access de otros QA.
- OAuth M2M y el scope transaccional mínimo se documentan como opción; la credencial de Ridaos DTI no está creada. La capacidad de crearla en esta cuenta y la pantalla de consentimiento legal de desarrollador no se verificaron. El secreto exclusivo no se creó ni almacenó.
- La configuración de acceso de soporte se había observado activa. No se verificó si desactivarla afecta a soporte/obligaciones, así que permanece sin cambios.
- Gmail de consumidor gratuito no ofrece el DPA de encargado de Google Workspace. No se contrató, migró correo ni transfirieron datos. Evaluar Workspace u otra alternativa empresarial antes de datos que requieran encargo contractual.
- Los textos legales de publicación siguen siendo borradores privados y no aprobados. No publicar NIF, afirmar una base jurídica o plazo como aprobado, ni presentar términos/política incompletos como definitivos.

## B. Brevo transaccional y QA

- Estado anterior de transporte QA: desactivado; no se cambió. No se llamó a Brevo, no se invocó el worker, ni se hizo envío.
- Las dos filas pendientes sin supresión se identificaron en QA como un pedido sintético: mismo pedido, destino `.invalid`, archivo marcado de prueba y forma de PaymentIntent de Stripe TEST. Antes de cambiarlas, ambas eran `pending`, intento cero, sin reclamación ni envío. La aprobación del objetivo habilitó exclusivamente su supresión.
- Resultado de la única operación acotada: 2 supresiones nuevas auditadas mediante RPC, actor con `manage_notifications`, razón `qa_synthetic_invalid_recipient`, clave idempotente por fila. Estado después: seis pendientes suprimidas y auditadas, cero no suprimidas, cero reclamadas/procesando; las cuatro supresiones históricas siguen iguales. No se alteraron pedidos, PaymentIntents, archivos ni eventos financieros.
- La sonda local fija `X-Sib-Sandbox: drop`, `dti-sandbox@example.invalid`, no invoca worker/outbox y descarta cuerpos de respuesta. Sus 5 pruebas simuladas pasan; no constituyen una certificación remota. La única llamada autorizada continúa bloqueada por falta de evidencia contractual y credencial dedicada comprobada.

## C. Marketing y cookies

- La arquitectura local incorpora una casilla comercial independiente, desmarcada, y un endpoint de baja con confirmación; también conserva versión, texto, hash SHA-256, hora de servidor, origen, finalidad, pedido e idempotencia. La captura permanece bloqueada por código porque no hay evidencia documental verificable del texto legal aprobado. El estado actual no recoge consentimientos.
- El DDL está únicamente en `docs/dti/dti-marketing-consent-migration-draft.sql`; la CLI Supabase no está instalada, por lo que no se generó una migración numerada ni se aplicó esquema en QA. El endpoint local no está desplegado. El secreto HMAC de baja no se creó.
- Se conserva la separación entre marketing y avisos transaccionales; el nuevo endpoint no accede al outbox, no invoca worker ni transportes. No se importaron contactos, no se habilitaron campañas/anuncios, no se conectaron Meta Ads/Google Ads y no se añadieron píxeles. La exclusión de futuras bajas está preparada como comprobación de estado, pero no existe remitente de marketing.
- El borrador de privacidad y el aviso comercial siguen pendientes de aprobación verificable. No habilitar captura, envío ni rastreadores hasta aportar evidencia legal, ejecutar y probar la migración en QA y autorizar cada cambio remoto requerido.

## D. Checkout, operaciones y endpoints

- Se preserva la certificación Stripe TEST V3.7 previa; no se creó otro pago ni PaymentIntent. En esta revisión, la suite local reejecutada cubre recuperación de invitado, estado confirmado tras webhook y restricciones de segundo pago. No implica nueva transacción remota.
- El runbook anterior confirmó que el destino histórico `?wc-api=wc_stripe` está activo en Stripe TEST y Live, recibe 23 tipos y devolvió 405 en reintentos de eventos TEST; en Live no se observaron entregas recientes. No hay integración WooCommerce en el código actual. **No retirar ni desactivar el webhook** sin autorización específica; preservar evidencia y comprobar eventos pendientes/correct endpoint antes de proponer rollback.
- El circuito backend existente separa pago confirmado de revisión técnica, aprobación/rechazo de arte y producción. Los textos y estados comerciales fueron cubiertos por pruebas locales. No se realizaron operaciones de staff con datos reales.

## E. Dirección visual y QA local

- Dirección visual A — Industrial Cinema aprobada por el propietario para QA. Se aplicó al hero DTI con copy claro de producto real, DTI Innuro, precio, ancho y CTA; la búsqueda se expresa como DTF. Se mantuvo la ilustración vectorial con rótulo explícito de esquema, porque no hay fotografía real de Innuro en `public/assets`; no se usa el coche de la secuencia como fotografía del producto.
- El configurador y el checkout existentes se conservaron. Inspección local a 390 × 844: CTA, precio, ancho, términos de búsqueda y esquema visibles; sin desbordamiento horizontal evidente. Esta es verificación de navegador con tamaño emulado, no prueba física iPhone/Safari ni Android/Chrome.
- `npm test`: 126/126 PASS; `npm run lint`: PASS; `npm run build`: PASS; `git diff --check`: PASS. La Preview desplegada sigue en el SHA base hasta publicar un candidato nuevo. El diseño no tiene aceptación final del propietario.

## F. Matriz de release

| Área | Estado | Evidencia / bloqueo |
|---|---|---|
| Desarrollo DTI y negocio | PASS local | 126 pruebas; precios, ancho, plazos, adaptación y envío cubiertos |
| Stripe TEST | PASS previo / sin regresión local | No se repitió pago; suite local PASS |
| Brevo transporte | BLOCKED | DPA/aprobación sin documento y M2M no creado; una llamada remota no ejecutada |
| Outbox QA | PASS acotado | 6 supresiones auditadas; 4 históricas + 2 sintéticas nuevas; nada reclamado |
| Marketing | PREPARADO local / BLOCKED para activación | Consentimiento y baja implementados localmente; captura cerrada por falta de aprobación verificable; borrador SQL no aplicado; no hay remitente |
| Seguridad | PASS parcial | QA separada; sin secretos ni envío; revisión completa no repetida |
| Privacidad/contratos | BLOCKED | Aprobación declarada, prueba contractual/versionada pendiente; texto público no aprobado |
| Diseño | PASS de dirección / NOT VERIFIED final | A aprobada e implementada local; faltan Preview candidate y aceptación final |
| Dispositivos | NOT VERIFIED | iPhone/Safari y Android/Chrome físicos pendientes; esperar candidata y gates legales |
| Operaciones/endpoint Woo | NOT VERIFIED para retirada | Destino Stripe heredado activo en ambos modos; retirada requiere autorización adicional |
| DNS/dominios | NOT CHANGED | No tocar DNS; candidato aún no publicado |
| Preview candidate | BLOCKED | El SHA desplegado es el base; requiere commit/push permitido y revisión del candidato |
| Production/rollback | NOT AUTHORIZED | Requiere decisión y autorización de publicación separadas |

## Siguientes pasos exactos

1. Aportar en el expediente privado la versión/entidad/fecha/evidencia de aceptación del DPA y aprobación de la matriz; no compartir secretos ni datos fiscales aquí.
2. Verificar la creación M2M en Brevo y el scope mínimo sin aceptar nuevos términos; usar almacenamiento secreto QA dedicado.
3. Revisar `RIDAOS_DTI_MARKETING_QA_PREPARATION_2026-12-07.md`; acreditar aprobación legal, generar/validar la migración con CLI, obtener autorización de aplicación QA, configurar el secreto de baja y probar ownership/idempotencia; mantener transporte apagado.
4. Revisar el webhook legado Stripe TEST/Live y eventos pendientes; no desactivarlo sin autorización adicional.
5. Generar Preview QA con un SHA inmutable, revisar diseño/checkout y luego pedir al propietario las pruebas físicas con sus iPhone y Android.
6. Solo después de que legal, operativa y pruebas de dispositivo estén cerradas, presentar matriz y rollback para autorización final de publicación.

## G. Addendum — consentimiento comercial local

- Dirección Industrial Cinema y configuración DTI se mantienen. Se añadió checkout y pantalla de baja en código local; la ruta noindex requiere confirmación POST, el token HMAC no contiene el email y no se modifica ningún estado con una visita GET.
- La captura está cerrada por código (`DTI_MARKETING_NOTICE_APPROVAL_EVIDENCED=false`). No se activa por variable Vite. Texto y versión siguen como borrador; la revisión legal declara aprobación, pero la evidencia versionada sigue pendiente.
- La función Edge local valida ownership de pedido invitado/autenticado y usa exclusivamente RPC restringidos. No envía correo, no consulta ni reclama el outbox y no accede al worker. La clave HMAC dedicada no existe.
- El DDL solo está en un borrador de documentación, no numerado ni probado sobre PostgreSQL. Supabase CLI y Deno no están disponibles en este entorno. No se tocó Supabase QA ni se desplegó la función.
- Verificación local posterior a los cambios: suite completa `133/133 PASS`, lint `PASS`, build `PASS` y `git diff --check` `PASS`; pruebas focalizadas del marketing `7/7 PASS`. No equivalen a ejecución SQL, pruebas de función remota, Browser Preview ni pruebas físicas de dispositivo.
- Estado de lanzamiento permanece bloqueado por evidencia contractual, credencial M2M, migración/función QA, retención y privacidad aprobadas, Preview candidato revisado y validación física final.

## Addendum actual — evidencia posterior al SHA base (2026-12-07)

Este addendum actualiza los puntos cuyo estado cambió después del informe original; las secciones anteriores son el snapshot histórico de su fecha y no deben leerse como el estado remoto actual.

- **Rama actual:** feat/dti-performance-lab-v1-6, HEAD local 5f6648f547343dd556fca6f78e31304d4fe7db70; alineada con origin en la comprobación actual. Hay cambios de trabajo locales preexistentes y no se publicaron en esta revisión.
- **Preview:** el deployment Vercel ridaos-pl3p371u2-projectmanagmentnotion-costacleans-projects.vercel.app está READY, branch feat/dti-performance-lab-v1-6, SHA 5f6648f547343dd556fca6f78e31304d4fe7db70. Alias Git: ridaos-git-f-2c0516-projectmanagmentnotion-costacleans-projects.vercel.app. La protección de Preview está activa; un fetch autenticado del contenido no se verificó en este checkpoint. No equivale a Production ni a aprobación de lanzamiento.
- **Industrial Cinema:** el propietario eligió la propuesta A para QA; está implementada en la candidata. Esta elección permite la iteración QA, no constituye aceptación visual final. La inspección anterior fue con viewport emulado; iPhone/Safari y Android/Chrome físicos siguen NOT VERIFIED.
- **Brevo plan y separación:** Plan Free, 300 correos/día y usuario único; sin subcuentas disponibles en este plan. No hay aislamiento técnico entre empresas en una cuenta compartida. Las dos API keys existentes de acceso completo no se usaron. El permiso de acceso de soporte se desactivó y el panel confirmó el guardado.
- **Brevo M2M:** tras autorización específica se creó app privada Ridaos DTI QA, solo transactional.email:write. El Client Secret aún no está en Supabase QA porque la revisión automática rechazó transferirlo con portapapeles compartido. Se requiere que el titular lo copie directamente en BREVO_CLIENT_SECRET del secret store QA y confirme. No hubo llamada remota ni envío.
- **Outbox y transporte QA:** una consulta de solo lectura confirmó seis filas pending, todas suprimidas; cuatro históricas y dos de fixtures sintéticos previamente autorizados/suprimidos. Cero intentos, reclamaciones o envíos. El transporte sigue apagado; en este trabajo no se alteraron filas.
- **DPA y Gmail:** el propietario declara aprobación de asesoría, pero no se halló evidencia contractual versionada/aceptada para Brevo. Google confirma que Gmail de consumidor no ofrece DPA y no actúa como encargado para las versiones de consumidor: [Google Privacy Help Center](https://support.google.com/policies/answer/9581826). No se contrató Workspace ni se migró correo.
- **Verificación local actual:** npm test 133/133, npm run lint PASS y npm run build PASS. Estos resultados no certifican la llamada remota de Brevo, el fetch protegido de Preview, migraciones remotas, aceptación contractual ni dispositivos físicos.
- **Release:** OBJETIVO PARCIALMENTE CUMPLIDO. Persisten evidencia contractual/entidad firmante, depósito manual del secreto, única prueba Sandbox autorizada condicionada a esos gates, aceptación visual final, pruebas físicas móviles y revisión de Preview protegida. No se tocó main, Production, DNS, Stripe Live ni el transporte.

## Addendum técnico M2M (07-12-2026)

La revisión de código encontró que el worker transaccional existente todavía leía BREVO_API_KEY y enviaba el header api-key, incompatible con la nueva app M2M dedicada. Se corrigió el código local:
- La sonda y el worker obtienen token por client_credentials desde https://api.brevo.com/realms/partner/oauth/token, solicitan explícitamente transactional.email:write y autentican la petición al endpoint SMTP con Authorization: Bearer.
- El worker mantiene el token solo en memoria de la instancia y lo renueva antes de expirar; no imprime token, secreto ni cuerpos del proveedor. El adaptador Resend no cambió.
- Para QA se requieren las variables BREVO_CLIENT_ID y BREVO_CLIENT_SECRET en Edge Function Secrets. La primera es el OAuth Client ID (no App ID); la segunda sigue pendiente de pegado humano en Supabase QA. No se desplegó la función ni se activó transporte.
- La sonda conserva X-Sib-Sandbox: drop, destino .invalid, sin importación del worker/outbox ni reintentos de envío.
- Verificación del checkpoint histórico (07-12): focused 11/11, npm test 136/136, lint PASS, build PASS y git diff --check PASS. La suite posterior llegó a 138/138; no hubo llamada a Brevo.

Fuentes técnicas: [guía M2M de Brevo](https://developers.brevo.com/docs/oauth-m2m-authentication), [OAuth scopes](https://developers.brevo.com/docs/oauth-scopes), [endpoint de envío transaccional y esquema Bearer](https://developers.brevo.com/reference/send-transac-email).

## Addendum legal local — 07-12-2026

La auditoría local confirmó que `src/pages/Legal.tsx` continúa siendo un índice de resúmenes; no equivale a una política o contrato completos. Se añadieron `docs/legal/TERMINOS_DTI_BORRADOR_NO_PUBLICAR.md` y `docs/legal/COOKIES_DTI_BORRADOR_NO_PUBLICAR.md` como borradores internos, junto a la política de privacidad ya existente. Los textos recogen condiciones DTI confirmadas y separan propuestas de hechos verificados.

No se añadió NIF ni información privada de titular al código o a los documentos nuevos. Se mantiene la página legal web sin publicar como versión final hasta completar identificación, confirmar desistimiento/garantías con asesoría, acreditar el DPA y aprobar la matriz, verificar cookies en runtime y confirmar medios de pago/disponibilidad del checkout. La captura de marketing sigue cerrada por falta de evidencia documental; la migración/función QA de marketing no se aplicó ni desplegó. No se hicieron escrituras remotas ni llamadas a proveedores.

Fuentes oficiales de trabajo: BOE LSSI y TRLGDCU; guía de cookies AEPD (mayo 2024); RGPD EUR-Lex. Ver enlaces y límites en los dos borradores.

### Estado al cierre de esta verificación local (07-12-2026)

- Página legal candidata añadida en `src/pages/Legal.tsx`/`src/pages/Legal.css`, siempre identificada como borrador no contractual; NIF y datos fiscales no incluidos.
- Suite histórica `npm test` (07-12): 136/136 PASS; lint PASS; TypeScript/Vite build PASS; `git diff --check` PASS. Posteriormente se verificaron 138/138.
- La autorización de crear la app M2M dedicada y depositar su secreto en Supabase QA está acreditada. El secreto no se da por almacenado hasta comprobarlo sin leer ni exponer su valor; no hubo llamada a la API de Brevo.
- Estado final sigue **OBJETIVO PARCIALMENTE CUMPLIDO**: faltan evidencia DPA/entidad firmante, depósito verificable del secreto en QA, una llamada Sandbox autorizada y respuesta real del proveedor, Preview candidato revisado y aceptación visual/móvil. Transporte apagado; sin cambios remotos en esta verificación.

### Actualización de UI legal y revisión visual

La auditoría de solo lectura halló que `Legal.tsx` estaba tomando identidad de `localSeoContent`, cuyos campos no representaban al responsable/canal legal. Se reemplazó esa dependencia por los datos confirmados en el expediente privado y se conservó el NIF fuera del bundle. El aviso legal continúa claramente marcado como borrador interno hasta la aprobación y evidencia contractual.

Se añadieron dos propuestas mobile-first al proyecto Stitch privado existente: editorial cinematográfica y configurador primero. El usuario ya eligió Industrial Cinema como dirección general para iteración QA; las composiciones A/B aún requieren aceptación visual final. No se cambió la implementación de landing a partir de estas propuestas.

### Búsqueda de evidencia contractual (07-12-2026)

La búsqueda read-only en Drive para documentos DPA/matriz no devolvió archivos accesibles. La búsqueda acotada en la cuenta de correo conectada a desarrollo tampoco encontró mensajes de aprobación. La cuenta comercial Ridaos no está conectada a las herramientas disponibles, así que no se inspeccionó ni se asume evidencia allí. El estado legal continúa `APROBACIÓN DECLARADA — EVIDENCIA PENDIENTE`; no se aceptó ningún término ni contrato.

La UI legal candidata evita utilizar datos del perfil SEO: usa los campos confirmados del expediente privado y no incorpora el identificador fiscal. El recuento 136/136 pertenece a una ejecución histórica; la verificación posterior llegó a 138/138, lint y build PASS.

## Matriz de release consolidada — estado actual (07-12-2026)

Esta matriz supersede los estados históricos de la tabla inicial donde existan adendas posteriores. Acredita el estado del worktree local y evidencia disponible, no una certificación de Production.

| Área | Estado | Evidencia actual |
|---|---|---|
| Desarrollo y lógica DTI | PASS local | 138/138 pruebas (2026-12-08); precio, envío, adaptación, plazos, archivos y estados cubiertos en la suite. |
| Stripe TEST | PASS previo / regresión local PASS | Certificación V3.7 previa preservada; no se creó otro pago ni PaymentIntent. |
| Brevo M2M | PREPARADO / BLOCKED | App QA creada con `transactional.email:write`; secreto aún no comprobado en Supabase QA. No se llamó a Brevo. |
| Brevo Sandbox | BLOCKED | Una llamada autorizada condicionada no se ejecuta hasta verificar DPA/evidencia y credencial QA; probe local usa `X-Sib-Sandbox: drop` + `.invalid`. |
| Outbox QA | PASS acotado | Seis `pending` suprimidas y auditadas; cuatro históricas y dos sintéticas; cero reclamadas o enviadas; transporte apagado. |
| Marketing | PREPARADO local / BLOCKED para activación | Consentimiento y baja separados; captura fail-closed, DDL borrador sin aplicar, endpoint sin desplegar, sin campañas/contactos/píxeles. |
| Seguridad | PASS parcial | Scope M2M limitado y código sin secretos; falta comprobar secret store, función QA y revisión runtime. |
| Privacidad y contratos | BLOCKED | Aprobación declarada; búsquedas read-only disponibles sin evidencia; Gmail comercial no conectado a herramientas. Borradores legales sin aprobación documentada. |
| Diseño | B ELEGIDA E IMPLEMENTADA EN QA | El propietario eligió Configurador primero; falta revisión renderizada y prueba física, no elección de concepto. |
| Dispositivos | NOT VERIFIED | iPhone/Safari y Android/Chrome físicos sin probar. |
| Operaciones post-pago | PASS local / NOT VERIFIED remoto | Guards y transiciones probados localmente; sin pruebas de staff con datos remotos en este checkpoint. |
| Endpoint Woo histórico | NOT VERIFIED para retirada | Destino heredado observado en TEST y Live; no hay integración Woo en código. No retirar sin autorización específica y verificación de eventos pendientes/destino correcto. |
| DNS / dominios | NOT CHANGED | Sin cambios. |
| Preview QA | READY / candidato QA | SHA `d20936327d2385ef2f57945e9b89380c8aefe1b8`, deployment `dpl_6tQP65956cpYjNExGfCbxJsZu5AV`; alias estable `https://ridaos-git-f-2c0516-projectmanagmentnotion-costacleans-projects.vercel.app`. Entradas root/carrito/checkout en 200; la revisión interactiva y dispositivos quedan pendientes. |
| Production / rollback | NOT AUTHORIZED | Requiere decisión y autorización de lanzamiento separadas. |

**Estado total:** OBJETIVO PARCIALMENTE CUMPLIDO. No se modificaron `main`, Production, DNS, Stripe Live ni el transporte.
## Addendum de continuidad — 08-12-2026

- Verificación sobre esta rama: npm test 138/138 PASS; npm run lint PASS; npm run build PASS.
- La Preview protegida responde HTTP 200 y Vercel informa READY en SHA 5f6648f547343dd556fca6f78e31304d4fe7db70, con alias estable ridaos-git-f-2c0516-projectmanagmentnotion-costacleans-projects.vercel.app. La respuesta confirma el HTML de entrada, no la UI interactiva renderizada de landing, producto, carrito y checkout.
- Supabase QA uzldkpnenmfjfwqfkhre: lectura agregada confirmó 6/6 notificaciones pending suprimidas, 6 eventos de auditoría, cero intentos y cero filas reclamadas/procesando.
- No hay herramienta conectada para enumerar los nombres de Edge Function secrets sin leer valores; no se afirma presencia de BREVO_CLIENT_ID ni BREVO_CLIENT_SECRET. La app M2M existente se documentó con el único scope transactional.email:write; esta revisión no pudo releer Brevo sin el control de navegador.
- La Edge Function QA dti-notification-worker está desplegada como versión 6 y su fuente todavía usa BREVO_API_KEY; el código local ya usa OAuth M2M. El guard de transporte retorna transport_disabled cuando la variable no es exactamente true, pero el valor actual de esa variable no se pudo inspeccionar por el canal disponible. No se desplegó la función.
- La evidencia concreta de DPA/versión/entidad firmante y versión de matriz no está en los documentos accesibles. Gate: CONTRACTUAL_EVIDENCE_PENDING; la declaración del propietario de que la asesoría los aprobó se conserva como declaración, no como prueba de archivo o aceptación.
- Las propuestas de Stitch están disponibles para decisión del propietario: https://stitch.withgoogle.com/projects/9724577795266542627/screens/8a6c431a14344b9186dea0802caaae53 (A, Editorial cinematográfica) y https://stitch.withgoogle.com/projects/9724577795266542627/screens/b00ab971b60049dcb2976bf33c12ee04 (B, Configurador primero). No se implementó una nueva dirección visual.
- El commit 3a99efc102a2c5eca53c6ed74bd95b588f5bbc61 se publicó solo en feat/dti-performance-lab-v1-6 y su Preview está READY bajo el alias estable indicado arriba. Los cambios documentales y src/pages/Legal.tsx siguen locales, sin stage ni commit.
- Estado general: OBJETIVO PARCIALMENTE CUMPLIDO.

## Addendum de continuidad — 09-12-2026

- Commit QA actual: `d20936327d2385ef2f57945e9b89380c8aefe1b8`; deployment `dpl_6tQP65956cpYjNExGfCbxJsZu5AV` READY; alias estable `https://ridaos-git-f-2c0516-projectmanagmentnotion-costacleans-projects.vercel.app`.
- Rutas SPA root, `/carrito` y `/checkout`: HTTP 200. La ruta de producto es `/#/producto/dti-por-metro`; el bundle servido confirma el orden configurador → especificaciones → esquema ilustrativo → plazos. Es comprobación del HTML/bundle, no una revisión visual interactiva.
- Diseño B elegido por el propietario e implementado en la Preview. Suite 138/138, lint y build PASS tras marketing y diseño B.
- Probe M2M listo en `scripts/dti-brevo-sandbox-probe.mjs`: exige `DTI_BREVO_SANDBOX_ACK=I_UNDERSTAND_NO_EMAIL`, Client ID/Secret en variables del proceso (nunca argumentos ni logs), scope exacto `transactional.email:write`, token Bearer, una única solicitud al endpoint con `X-Sib-Sandbox: drop` y destinatario fijo `.invalid`. El resultado no muestra tokens, cuerpos ni IDs de mensaje. Pruebas simuladas actuales: 5/5 PASS; no se contactó a Brevo.
- Probe M2M listo en `scripts/dti-brevo-sandbox-probe.mjs`: exige `DTI_BREVO_SANDBOX_ACK=I_UNDERSTAND_NO_EMAIL`, Client ID/Secret en variables del proceso (nunca argumentos ni logs), scope exacto `transactional.email:write`, token Bearer, una única solicitud al endpoint con `X-Sib-Sandbox: drop` y destinatario fijo `.invalid`. El resultado no muestra tokens, cuerpos ni IDs de mensaje. Pruebas simuladas actuales: 5/5 PASS; no se contactó a Brevo.
- Marketing: elegibilidad local ahora bloquea suscripciones con `suppressed_at` o `suppression_reason`; tests incluyen baja, rebote, queja e invalidez. Consentimiento continúa independiente y fail-closed; enlaces de baja y validación de host HTTPS siguen cubiertos. DDL de supresión queda borrador local, sin aplicar; no hay campañas ni envíos.
- M2M: no se pudo verificar desde herramientas disponibles el permiso de la app ni la presencia de `BREVO_CLIENT_ID`/`BREVO_CLIENT_SECRET` en Supabase QA. El worker desplegado sigue v6 con `BREVO_API_KEY`, no se invocó. El flag remoto no es inspeccionable por el conector. No ejecutar Sandbox hasta verificar credenciales/contrato y flag apagado.
- Cuatro supresiones históricas y dos sintéticas constan como intactas en la última lectura de solo lectura previa; no se volvió a consultar la cola.
- DPA y matriz: aprobación declarada por el propietario; falta archivo/versiones/entidad firmante y evidencia concreta para vincular la aprobación. `CONTRACTUAL_EVIDENCE_PENDING`.
- Se conservan sin commit la página legal candidata y todos los documentos privados. No se tocó Production, `main`, DNS, Stripe Live, Supabase ni transporte.

**Estado:** OBJETIVO PARCIALMENTE CUMPLIDO. Siguen pendientes los gates de Brevo/contrato, verificación visual renderizada y pruebas físicas iPhone/Safari y Android/Chrome.

## Addendum de continuidad — 10-12-2026

- Verificación ejecutada sobre el worktree local `feat/dti-performance-lab-v1-6`, HEAD `f8fce9bce8a4785aa172520c9d2e1e01eed26422`, incluyendo los cambios tracked y untracked conservados: `npm.cmd run test` 141/141 PASS; `npm.cmd run lint` PASS; `npm.cmd run build` PASS (TypeScript y Vite, 484 módulos); `git diff --check` PASS.
- Los recuentos 136/136 y 138/138 anteriores pertenecen a ejecuciones históricas; la verificación actual es 141/141.
- El build solo actualizó artefactos ignorados. El worktree mantuvo sus 6 archivos tracked modificados y 41 archivos untracked. No se llamó a Brevo, Supabase ni Stripe, y no se desplegó ni aplicó migración.