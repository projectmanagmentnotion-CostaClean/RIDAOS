# Ridaos DTI — preparación Brevo

## Remitente registrado en Brevo

- Dominio transaccional: `tx.ridaosprint.com`
- Dirección From: `pedidos@tx.ridaosprint.com`
- Nombre visible: `RIDAOS PRINT`
- Reply-To: `tiendaridaosprint@gmail.com` (Gmail habitual confirmado por el propietario)
- Estado del remitente: verificado (comprobado en la cuenta el 5 de diciembre de 2026)

Brevo muestra `tx.ridaosprint.com` autenticado y con marca. El remitente exacto `RIDAOS PRINT <pedidos@tx.ridaosprint.com>` se guardó y aparece verificado. El formulario del remitente no configura Reply-To; el adaptador DTI fija `tiendaridaosprint@gmail.com` al enviar cada mensaje. No se guardaron ajustes de retención, previews o tracking. El transporte permanece desactivado y no se envió ningún correo.

La API transaccional admite `sender.name` y `replyTo.email` en `POST /v3/smtp/email`; el adaptador local puede incluir ambos opcionalmente. La retención, previews y seguimiento son ajustes de cuenta/proveedor: este cambio de código no los aplica. La API de evento e individual y la de batches comparten endpoint, pero la guía vigente sobre idempotencia está titulada y delimitada a batch. El changelog de Brevo documenta 15 minutos para el endpoint individual; se conserva ese modelo de test, no se eleva a 30 minutos por extrapolación. En todos los casos, una entrega incierta requiere conciliación humana y nunca reenvío automático.

## Configuración del dominio y límites pendientes

El dominio raíz `ridaosprint.com` se muestra sin autenticar; el subdominio transaccional `tx.ridaosprint.com` sí aparece autenticado y con marca. No se modificó DNS durante esta fase. El Reply-To usa el Gmail confirmado; no se ha confirmado un buzón receptor para `pedidos@tx.ridaosprint.com`, pero la verificación automática del dominio permitió registrar el remitente sin solicitar un código.

Los MX, SPF y DMARC del dominio raíz deben permanecer intactos. La aprobación para enviar informes agregados DMARC a `rua@dmarc.brevo.com` sigue pendiente, igual que la aprobación del DPA vigente de Brevo. No publicar el registro DMARC del subdominio con `rua` hasta aprobar expresamente ese envío de informes. El transporte permanece desactivado y no se han enviado correos.

## Privacidad y contrato: aprobación humana

Antes de enviar datos a Brevo, una persona autorizada debe revisar y aceptar el DPA/ToS vigente, la identidad de Ridaos como responsable, el anexo actual de subencargados, ubicaciones de acceso/procesamiento, transferencias fuera del EEE y sus salvaguardas/objeciones. Revisar además base jurídica, transparencia al cliente, finalidad transaccional, derechos, contacto de privacidad y retención en el aviso de privacidad. No reutilizar listas para marketing. Mantener el correo transaccional mínimo: destinatario, estado de pedido y referencia; no incluir archivos de arte ni enlaces privados.

Configuración y contrato se revisan en Brevo antes de activar:

- [DPA de Brevo](https://help.brevo.com/hc/en-us/articles/15403782599570-Where-can-I-find-the-Data-Processing-Agreement-DPA)
- [Términos y DPA](https://www.brevo.com/legal/termsofuse/)
- [Alojamiento de datos](https://help.brevo.com/hc/en-us/articles/360001005510-Data-storage-location)
- [Retención de logs y previews](https://help.brevo.com/hc/en-us/articles/4415743225746-Configure-a-custom-retention-period-for-your-transactional-logs-and-email-previews)
- [Autenticación de dominio](https://help.brevo.com/hc/en-us/articles/12163873383186-Authenticate-your-domain-with-Brevo-Brevo-code-DKIM-DMARC)
- [Enviar un email transaccional](https://developers.brevo.com/reference/send-transac-email)
- [Idempotencia documentada para batch](https://developers.brevo.com/docs/heterogenous-versions-batch-emails)
- [Historial Brevo: idempotencia del endpoint individual](https://developers.brevo.com/changelog/2021/11/10)

## Migración de conciliación aplicada en QA

El permiso propuesto `manage_notifications` no se asigna a ninguna cuenta en este cambio. La lista muestra solo incidencias `uncertain` y `failed`, error seguro, fechas, intentos y el tag determinista que se consulta en los logs de Brevo. La referencia de evidencia se transforma en el navegador a SHA-256; solo se transmite/almacena la huella, fuente, actor, decisión, estado anterior/nuevo y hora. La resolución SQL usa `FOR UPDATE`, estado esperado e idempotency key para impedir decisiones simultáneas incompatibles.

Las decisiones son: confirmar envío (`sent`), evidencia de no aceptación y autorización manual de un reintento (`retry`, solo antes del límite de seis intentos), o cerrar sin reenvío (`failed`). `pending` no se muestra ni se toca. No se llama al worker desde el panel.

El archivo local es `supabase/migrations/20261203111810_dti_notification_reconciliation.sql`; su nombre se alineó al timestamp asignado por Supabase MCP. La versión remota es `20261203111810_dti_notification_reconciliation`. Depende de `20261203090410_dti_notification_uncertain_delivery`. Proyecto destino: Ridaos DTI QA (`uzldkpnenmfjfwqfkhre`, PostgreSQL 17).

### Controles y aplicación

- Antes de aplicar, se verificaron el proyecto, la migración base, la ausencia de esta migración, el SHA-256 esperado, `DTI_EMAIL_TRANSPORT_ENABLED=false` (validado por digest sin leer ni divulgar el valor) y siete filas `pending`.
- Se usó una sola llamada `supabase_apply_migration` para el proyecto QA con nombre `dti_notification_reconciliation` y el SQL íntegro del archivo. Supabase asignó la versión `20261203111810`.
- No se usaron `execute_sql` para DDL ni `db push`; no se invocaron workers, no se desplegaron funciones y no se enviaron correos.

### Verificación posterior

- La migración base sigue en el historial y la versión `20261203111810` aparece una sola vez.
- La tabla de auditoría existe, tiene RLS habilitado y continúa vacía. `service_role` solo puede leerla; `anon` y `authenticated` no pueden leerla.
- La vista de auditoría tiene `security_invoker=true` y solo `service_role` puede leerla.
- El wrapper RPC es `SECURITY INVOKER`; la función privada es `SECURITY DEFINER`. Solo `service_role` puede ejecutar el wrapper. No se asignó `manage_notifications` a ninguna cuenta.
- El outbox continúa con siete filas `pending`, cero filas de auditoría asociadas y siete filas totales. No se procesó ninguna notificación.

Para futuras migraciones, no usar `db push` si se pretende aplicar una sola versión: puede incluir otros archivos pendientes. Con MCP, aplicar una migración individual, guardar el timestamp que devuelve el servidor y alinear el nombre local a esa versión.

Validación local del 3 de diciembre de 2026: PostgreSQL 17 single-user aplicó el SQL sobre un esquema mínimo efímero y pasó transiciones `failed → sent`, `failed → failed`, replay idempotente, rechazo del reintento tras seis intentos, rechazo de un estado esperado obsoleto, denegación para un actor sin permiso, ACL sin ejecución para `anon`/`authenticated`, huella y actor correctos en la auditoría y conflicto al reutilizar una clave idempotente con otra evidencia. El runner de dos sesiones PostgreSQL confirmó la carrera: la primera resolvió `uncertain → sent`, la segunda esperó el bloqueo y recibió `notification_state_conflict`; la auditoría terminó con exactamente una fila válida. Resultado de concurrencia: PASS. El runner también verifica que las siete filas `pending` de fixture permanezcan idénticas tras aplicar la migración. Los clústeres temporales se eliminan al terminar.

## Prueba futura de un solo correo (no ejecutada)

Tras aprobación contractual, remitente autenticado, configuración privacy y autorización expresa del destinatario, usar una solicitud manual aislada directamente al endpoint individual con mensaje mínimo, un UUID nuevo en `body.headers.idempotencyKey`, un destinatario y sin order data. No invocar `dti-notification-worker`, ni siquiera con `batchSize: 1`: reclamaría el outbox histórico. Si hay timeout, consultar el tag en Brevo y conciliar antes de repetir. No usar credenciales reales en pruebas locales.

Runner reproducible de la carrera PostgreSQL en Windows PowerShell: `tests/scripts/Test-DtiNotificationReconciliationConcurrency.ps1`. Usa solo localhost, esquema y datos sintéticos, requiere PostgreSQL 15–17 y elimina el directorio temporal al finalizar.
