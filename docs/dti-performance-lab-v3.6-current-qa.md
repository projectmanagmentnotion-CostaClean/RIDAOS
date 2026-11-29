# RIDAOS DTI Performance Lab V3.6 — Estado QA y preparación

Fecha: 29 de noviembre de 2026
Rama: `feat/dti-performance-lab-v1-6`
SHA base revisado: `e1e38807f7d35e55c47eaeaef549b63ef4081c51`
Supabase: Ridaos DTI QA `uzldkpnenmfjfwqfkhre`
Preview QA de la corrección: `https://ridaos-bq1pexfxw-projectmanagmentnotion-costacleans-projects.vercel.app` (build `76aa9600a327acfb785d1d9c53ab56c47be26e1d`, READY)

Este informe actualiza la evidencia de QA observada el 28-11-2026 y la regresión local ejecutada el 29-11-2026. No modifica Production, DNS, Stripe Live ni `main`.

## Estado actual

| Estado | Área | Evidencia y alcance |
|---|---|---|
| PASS | Rama aislada | Rama `feat/dti-performance-lab-v1-6`, basada en `e1e38807f7d35e55c47eaeaef549b63ef4081c51`. El commit de esta corrección y la Preview QA se verifican en el registro de despliegue; `main` no se modifica. |
| PASS | DTI Only y precios QA | La revisión anterior de Supabase QA confirmó `dti_only_mode=true` y producto publicado `dti-innuro`. No se modificó el flag. Configuración visible: 1 m, 15 € producto IVA incluido, 5 € envío, total 20 €. |
| VERIFIED IN SOURCE | CORS QA | La lectura actual de las seis funciones activas en Supabase QA confirma que todas usan `dtiCorsOriginsForProject` y `DTI_ALLOWED_ORIGIN`. El helper conserva la allowlist configurada y añade solo el origen Preview exacto cuando `SUPABASE_URL` pertenece al ref QA. Versiones remotas actuales: orders v9, artwork v8, accept-artwork v8, payment-intent v8, adaptation-quotes v8 y staff-operations v12. La lectura de fuente no demuestra por sí sola la respuesta CORS en vivo; el HTTP directo desde este entorno no resolvió el host. |
| PASS | Pedido y arte sintético QA | Pedido de prueba `917f2234-05ec-41cf-b633-1d227cba5766`, importe 2.000 céntimos EUR. Supabase informa 1 versión de arte y validación `passed`. El PNG es sintético; no es arte de cliente. |
| PASS | Pago en Stripe TEST | La lectura de Supabase QA enlaza un PaymentIntent de prueba al pedido y un evento `payment_intent.succeeded` procesado. No se guardó ni expuso ningún client secret en los cambios. |
| PASS | Importe y asociación | El PaymentIntent está en modo TEST (`livemode=false`), por 2.000 céntimos EUR, y sus metadatos enlazan con el pedido QA correcto. Pedido y último intento en Supabase registran también 2.000 EUR. |
| PASS | Estado final del pedido | Consulta de solo lectura en Supabase QA: `paid_awaiting_technical_review` / `paid`, total 2.000 céntimos EUR, un intento y un PaymentIntent. No se inició producción; se conserva la revisión técnica previa. |
| PASS | Webhook del intento actual | `dti_stripe_events` registra un solo `payment_intent.succeeded` para el PaymentIntent; `processed=true`, recibido y procesado el 28-11-2026 14:12:09 UTC. La confirmación de QA acredita el resultado final; no se generó un segundo evento. |
| PASS | Guardas de idempotencia | Supabase tiene un intento con clave no nula y un PaymentIntent; hay índices únicos para clave e ID de PaymentIntent y una restricción parcial de un intento vivo por pedido. El código reutiliza el intento y su clave al reintentar la llamada Stripe. El webhook QA v6 valida la firma sobre el cuerpo y procesa por RPC; el registro de evento usa `stripe_event_id` como clave primaria y `ON CONFLICT DO NOTHING`. |
| PASS — EJECUCIÓN POSTGRESQL HISTÓRICA | Rechazo, duplicado e idempotencia PostgreSQL | La matriz V2.5 registra `supabase/tests/dti-commerce.integration.sql` ejecutada en transacción con rollback, incluida la reconciliación de pagos y las rutas de rechazo/producción. La fixture no ha cambiado desde `3c95c43` (confirmado por `git diff --quiet`); las ampliaciones más recientes de rechazo y ciclo de producción ya estaban incorporadas antes de esa evidencia. No se volvió a ejecutar en esta sesión: la ejecución previa es evidencia específica, no un PASS nuevo. Riesgo residual: no hay reproducción local en el entorno actual. |
| PASS — LIMITADO | Preview UI | Vercel registra build `READY` para el SHA de feedback y el proyecto mantiene SSO activo para dominios `vercel.app`. La inspección visual previa del checkout renderizó el estado vacío en ventana estrecha y consola sin errores. |
| PASS — DOM / TEST AISLADO | Feedback de pago | Los seis resultados simulados se renderizan mediante el mismo componente de estado accesible `role=status` usado por el checkout. La fixture local muestra los estados con aviso explícito de que no conecta con Stripe/Supabase ni crea pedidos/pagos. |
| PASS | Revisión visual local — escritorio | Vite sirvió la fixture existente en `127.0.0.1:5173`; Chrome mostró los seis estados a la vez. Tipografía de marca legible, tarjetas diferenciadas y mensajes cian sobre fondo oscuro con contraste visual alto; no se observó texto cortado ni desbordamiento horizontal en el viewport capturado (~1008 px). |
| BLOCKED — COMPROBACIÓN MANUAL PREPARADA | Revisión visual local — iPhone/móvil | Chrome Device Toolbar no pudo activarse mediante los controles documentados de la integración; el atajo enviado al tab no abrió DevTools. No se usó CDP ni una vía alternativa. La comprobación manual queda definida abajo. Riesgo residual de presentación móvil, no crítico para la seguridad de pagos. |
| NOT VERIFIED | Pedido anterior | El estado de PaymentIntent/webhook del pedido `4d17e9cc-90b0-47ac-b4e1-d46c358ee1f6` no se volvió a consultar en esta sesión. |
| NOT VERIFIED | Staff autenticado | Sin sesión Auth QA reutilizable no se ha demostrado el 403 autenticado para usuario sin permisos. La cuenta invitada sigue sin permisos DTI según la última lectura disponible. |
| BLOCKED | Figma editable | La última respuesta de Figma MCP fue límite de llamadas del plan Starter. No se afirma que las pantallas enlazadas estén actualizadas. |
| PREPARED | Notificaciones | Outbox y worker existentes; transporte permanece desactivado. Las 15 pruebas unitarias de notificaciones pasaron en esta sesión. No se creó proveedor, remitente, secreto, registro DNS ni correo. |
| NOT READY | Production | No se publicará todavía. La matriz V3.4 contiene los requisitos de Vercel, Supabase, Stripe Live, Apple Pay, legal/IVA, SEO/consentimiento, correo, copias/rollback y pruebas Safari/iPhone. Cada requisito sigue pendiente de evidencia Production y de autorizaciones separadas. |

## Pruebas de esta sesión — 29 de noviembre

### Revalidación V3.6 posterior a `b2f2e7d`

- Rama comprobada: `feat/dti-performance-lab-v1-6`; HEAD inicial `b2f2e7de826b95970ceae1df49509663aad1dede`.
- Los cambios de fixture y matriz quedaron guardados en `b5eb830` (`test(dti): improve payment feedback visual fixture`), sin push.
- Vite arrancó mediante `npm.cmd run dev -- --host 127.0.0.1`; Chrome alcanzó directamente `http://127.0.0.1:5173/tests/fixtures/dti-payment-feedback-preview.html`.
- La captura visual local confirmó seis escenarios: `succeeded`, `processing`, `requires_action`, no confirmado, cancelado y error. Aviso visible de simulación, sin conexión a Stripe/Supabase ni creación de pedidos/pagos.
- Defecto reproducible corregido: la fixture cargaba `index.css` pero omitía `App.css`, haciendo que la tipografía y `inline-notice` difiriesen de checkout. Se añadió la hoja global de la aplicación; la nueva captura muestra tipografía sans de marca y mensajes cian legibles. No cambió lógica ni UI de producción.
- Móvil: BLOCKED desde Codex. Se intentó `Ctrl+Shift+M` desde el tab, sin abrir DevTools. Para revisión manual: arrancar `npm.cmd run dev -- --host 127.0.0.1`, abrir `http://127.0.0.1:5173/tests/fixtures/dti-payment-feedback-preview.html`, abrir Chrome DevTools con `F12`, pulsar el icono Device Toolbar o `Ctrl+Shift+M`, elegir dimensiones personalizadas `390 × 844` y revisar que los seis mensajes no se corten ni provoquen scroll horizontal. La fixture declara que no llama a Stripe/Supabase ni crea pedidos/pagos.
- SQL PostgreSQL: no se repitió porque hay evidencia histórica de ejecución específica de la fixture. La última modificación SQL fue `39858fa` el 26-11; la matriz V2.5 posterior (`3c95c43`, 26-11) registra su ejecución con rollback; el archivo actual es idéntico al de ese commit. El PostgreSQL local actual no se usó: `psql -w` falló sin contraseña y no se confirmó que la base sea desechable.
- No se creó pedido, PaymentIntent, pago ni evento; no se visitó Preview Vercel ni se tocó Stripe/Supabase.

- `node --test tests/dtiNotifications.test.mjs tests/dtiNotificationWorker.test.mjs tests/dtiNotificationOutboxSql.test.mjs`: 15 aprobadas, 0 fallidas.
- `npm test`: 75 aprobadas, 0 fallidas.
- Regresión enfocada de Stripe/feedback: 7 aprobadas, 0 fallidas; renderiza los mensajes simulados en el markup accesible del componente compartido.
- `npm run lint`: aprobado.
- `npm run build`: aprobado.
- `git diff --check`: aprobado (solo avisos Git de conversión LF/CRLF en dos archivos).
- `supabase --version`: no ejecutable porque el CLI no está instalado. La fixture SQL actual ya tiene evidencia de ejecución previa con rollback; esta sesión no la repitió. El listener PostgreSQL local no fue usado por falta de destino desechable verificado y credenciales disponibles.
- Verificación específica de firma y lógica comercial: `node --test tests/dtiCommerceBackend.test.mjs`: 9 aprobadas, 0 fallidas. Incluye la firma HMAC Stripe; no simula ni prueba el webhook real del pedido QA.
- Supabase QA (solo lectura): el pedido está `paid_awaiting_technical_review` / `paid`, 2.000 EUR céntimos; 1 intento, 1 PaymentIntent y 1 evento `payment_intent.succeeded` procesado. No se volvió a confirmar ni se creó un PaymentIntent nuevo.
- Preview de corrección: Vercel confirma `READY`, rama `feat/dti-performance-lab-v1-6`, SHA `76aa9600a327acfb785d1d9c53ab56c47be26e1d`. Proyecto `ridaos` con SSO habilitado para despliegues `vercel.app`; el checkout se abrió en Chrome en la Preview de código anterior.
- Inspección visual del checkout: viewport estrecho, página y estado vacío renderizados, consola sin errores. No fue posible ver mensajes del Payment Element con el carrito vacío.
- Feedback de pago: la fixture se abrió y capturó en Chrome por loopback; se verificaron visualmente seis mensajes simulados y se corrigió la carga de estilos de marca. La emulación iPhone sigue BLOCKED.
- Evidencia SQL: `docs/dti-performance-lab-v2.5-launch-matrix.md` registra que la fixture se ejecutó con `BEGIN/ROLLBACK`; su revisión V2.5 es posterior a la última modificación del SQL, y `git diff --quiet 3c95c43 -- supabase/tests/dti-commerce.integration.sql` confirmó que el contenido no ha cambiado desde entonces.
- Se confirmó por MCP que `uzldkpnenmfjfwqfkhre` corresponde a **Ridaos DTI QA**, activo en `eu-west-3`. También se leyeron los seis despliegues activos y se verificó la lógica exacta de CORS en cada código remoto. La comprobación HTTP directa no pudo resolverse desde este entorno (`Host desconocido`); por tanto, no cuenta como verificación de respuesta CORS en vivo ni del 403 autenticado.

## Próximos pasos

1. No volver a intentar el pago ni crear otro PaymentIntent. La prueba de pago TEST ya se reconcilió mediante el webhook.
2. Si se necesita ejecutar el E2E de rechazo y replay duplicado, habilitar Supabase CLI y una base local desechable; la fixture existe y no requiere cargos. No hacer replay contra el pedido QA pagado.
3. Con acceso de red disponible, verificar el preflight y la respuesta sin sesión de `dti-staff-operations`; completar después la prueba autenticada con cuenta sin permisos, sin conceder `review_artwork` ni `manage_production`.
4. Retomar la actualización de pantallas editables Figma cuando la integración permita escritura; no presentar la propuesta Stitch como diseño aprobado.
5. Mantener abierta la checklist Production de `docs/dti-performance-lab-v3.4-qa-readiness.md`. Pedir autorización separada antes de cambios Production, DNS, Stripe Live o apertura pública.

## Diagnóstico y resultado del checkout Stripe TEST — pedido `917f2234-05ec-41cf-b633-1d227cba5766`

Consulta de solo lectura inicial, 28-11-2026: el pedido estaba `awaiting_payment` / `unpaid`, 2.000 céntimos EUR; su intento `requires_payment_method` tenía un PaymentIntent TEST, todavía sin evento.

Los logs iniciales de `function_edge_logs` de Supabase QA entre `12:04:54Z` y `12:04:56.941Z` muestran la secuencia del lado servidor: `dti-orders` OPTIONS 200 y POST 201; `dti-artwork` OPTIONS 200 y POST 201; `dti-accept-artwork` OPTIONS 200 y POST 200; `dti-orders` OPTIONS 200 y GET 200; `dti-payment-intent` OPTIONS 200 y POST 200. No hay error HTTP de esas funciones. En ese momento Stripe TEST aún mostraba solo la creación del PaymentIntent; la confirmación ocurrió después.

Después, Supabase QA registró un evento firmado `payment_intent.succeeded` procesado y el pedido pasó a `paid_awaiting_technical_review` / `paid`. El resultado confirma el pago TEST y la reconciliación del webhook. La consola/red original ya no está disponible, así que no se determina retrospectivamente qué paso exacto del navegador produjo la demora entre el intento inicial y la confirmación.

La corrección de `src/features/dtf/DtiStripePayment.tsx` y `src/pages/Checkout.tsx` diferencia `succeeded`, `processing`, acción requerida y estados sin confirmación; el Payment Element se remonta al cambiar de pedido para no conservar estado visual anterior. Pruebas de regresión en `tests/dtiPaymentResult.test.mjs` y `tests/dtiStripeInstance.test.mjs`. El registro de commit y la Preview QA con el SHA correspondiente se informan al completar el push y el despliegue.

No crear otro PaymentIntent ni repetir el pago. Como paso posterior, ejecutar `supabase/tests/dti-commerce.integration.sql` en una base Supabase local aislada. No se modificó carrito, Production, DNS, `main` ni Stripe Live.
