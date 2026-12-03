# Ridaos DTI — preparación Brevo (propuesta, no aplicada)

## Remitente propuesto

- Dirección: `pedidos@ridaosprint.com`
- Nombre visible: `RIDAOS PRINT`
- Reply-to: `pedidos@ridaosprint.com`
- Retención de logs transaccionales: 3 meses
- Previews: no guardar
- Seguimiento de aperturas y clics: desactivado inicialmente

La API transaccional admite `sender.name` y `replyTo.email` en `POST /v3/smtp/email`; el adaptador local puede incluir ambos opcionalmente. La retención, previews y seguimiento son ajustes de cuenta/proveedor: este cambio de código no los aplica. La API de evento e individual y la de batches comparten endpoint, pero la guía vigente sobre idempotencia está titulada y delimitada a batch. El changelog de Brevo documenta 15 minutos para el endpoint individual; se conserva ese modelo de test, no se eleva a 30 minutos por extrapolación. En todos los casos, una entrega incierta requiere conciliación humana y nunca reenvío automático.

## Configuración de dominio pendiente

Registrar `ridaosprint.com` y el remitente en Brevo; obtener los registros exactos que genere la cuenta para verificación, DKIM y DMARC. Antes de pedir cambios DNS, comprobar SPF y DMARC existentes y evitar duplicar o reemplazar registros sin revisión. No se ha modificado DNS. Confirmar que el remitente puede recibir respuestas y quién monitoriza esa bandeja.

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

## Migración de conciliación preparada (sin aplicar)

El permiso propuesto `manage_notifications` no se asigna a ninguna cuenta en este cambio. La lista muestra solo incidencias `uncertain` y `failed`, error seguro, fechas, intentos y el tag determinista que se consulta en los logs de Brevo. La referencia de evidencia se transforma en el navegador a SHA-256; solo se transmite/almacena la huella, fuente, actor, decisión, estado anterior/nuevo y hora. La resolución SQL usa `FOR UPDATE`, estado esperado e idempotency key para impedir decisiones simultáneas incompatibles.

Las decisiones son: confirmar envío (`sent`), evidencia de no aceptación y autorización manual de un reintento (`retry`, solo antes del límite de seis intentos), o cerrar sin reenvío (`failed`). `pending` no se muestra ni se toca. No se llama al worker desde el panel.

El SQL revisado está en `supabase/migrations/<timestamp>_dti_notification_reconciliation.sql`. Depende de `20261203090410_dti_notification_uncertain_delivery`, que aparece aplicada en la historia de solo lectura de Ridaos DTI QA (`uzldkpnenmfjfwqfkhre`, PostgreSQL 17). Una consulta de solo lectura del 3 de diciembre de 2026 encontró exactamente siete filas QA con estado `pending`. La migración solo crea/ajusta esquema y funciones: no ejecuta el RPC, worker, envío ni DML sobre el outbox. El runner local aplica este archivo a un clúster aislado, compara siete filas `pending` sintéticas antes y después y exige que sigan idénticas y sin auditorías.

### Aplicación futura individual por Supabase MCP (requiere aprobación posterior)

1. Verificar que el destino sea únicamente `uzldkpnenmfjfwqfkhre` y que la versión base `20261203090410` siga en `list_migrations`.
2. Leer el contenido íntegro de la única migración versionada y usar una sola llamada `supabase_apply_migration` con `project_id: uzldkpnenmfjfwqfkhre`, `name: dti_notification_reconciliation` y ese contenido como `query`. No usar `execute_sql`, `db push` ni el worker.
3. El servidor MCP asigna su propio timestamp/version al registrar la migración. Tras éxito, consultar `list_migrations`, guardar la versión devuelta y renombrar el archivo local a `<version_devuelta>_dti_notification_reconciliation.sql` si difiere del timestamp local; luego actualizar el commit de rama para mantener sincronizada la historia.
4. Verificar que la nueva versión aparezca una sola vez y que el nombre y la migración base permanezcan presentes. La migración no procesa `pending`; el runner local ya cubre explícitamente las siete filas de prueba.

Este procedimiento está preparado, pero **la migración no se ha aplicado a QA**. No usar `db push`: podría aplicar otras migraciones locales pendientes.

Validación local del 3 de diciembre de 2026: PostgreSQL 17 single-user aplicó el SQL sobre un esquema mínimo efímero y pasó transiciones `failed → sent`, `failed → failed`, replay idempotente, rechazo del reintento tras seis intentos, rechazo de un estado esperado obsoleto, denegación para un actor sin permiso, ACL sin ejecución para `anon`/`authenticated`, huella y actor correctos en la auditoría y conflicto al reutilizar una clave idempotente con otra evidencia. El runner de dos sesiones PostgreSQL confirmó la carrera: la primera resolvió `uncertain → sent`, la segunda esperó el bloqueo y recibió `notification_state_conflict`; la auditoría terminó con exactamente una fila válida. Resultado de concurrencia: PASS. El runner también verifica que las siete filas `pending` de fixture permanezcan idénticas tras aplicar la migración. Los clústeres temporales se eliminan al terminar.

## Prueba futura de un solo correo (no ejecutada)

Tras aprobación contractual, remitente autenticado, configuración privacy y autorización expresa del destinatario, usar una solicitud manual aislada directamente al endpoint individual con mensaje mínimo, un UUID nuevo en `body.headers.idempotencyKey`, un destinatario y sin order data. No invocar `dti-notification-worker`, ni siquiera con `batchSize: 1`: reclamaría el outbox histórico. Si hay timeout, consultar el tag en Brevo y conciliar antes de repetir. No usar credenciales reales en pruebas locales.

Runner reproducible de la carrera PostgreSQL en Windows PowerShell: `tests/scripts/Test-DtiNotificationReconciliationConcurrency.ps1`. Usa solo localhost, esquema y datos sintéticos, requiere PostgreSQL 15–17 y elimina el directorio temporal al finalizar.
