# RIDAOS DTI — proveedor de correo transaccional

**Estado:** preparado localmente el 1 de diciembre de 2026. Transporte desactivado; no se enviaron correos ni se cambiaron servicios externos.

## Decisión provisional

Recomiendo preparar **Brevo como candidato de QA**, sujeto a revisión contractual y a la prueba real controlada de su API. Brevo declara que sus servidores de bases de datos están en la UE y publica un API REST sencillo. Eso encaja mejor con la preferencia de residencia europea y exige una adaptación pequeña del worker existente.

Esta recomendación no equivale a afirmar que todo tratamiento y acceso de soporte de Brevo permanezca en la UE. La documentación consultada confirma ubicación europea del alojamiento de bases de datos; antes de activación hay que confirmar contractualmente transferencias, subencargados y retención en el DPA aplicable a la cuenta. No se ha habilitado cuenta, remitente ni DNS.

## Comparativa

| Proveedor | Coste publicado consultado | API e integración con el worker | Región y privacidad | Operación/entregabilidad |
|---|---|---|---|---|
| **Brevo** | Gratis: 300 envíos/día, incluye correo transaccional. Starter desde 9 USD/mes en la página en inglés; precio final depende de tier/add-ons. El plan gratis puede añadir hasta 1.000 envíos transaccionales a una cola de reintento al superar el cupo diario; no se debe tratar como SLA. | `POST /v3/smtp/email` individual, clave `api-key`, remitente verificado. La página actual del endpoint describe la solicitud individual; el changelog oficial de idempotencia identifica ese mismo endpoint y una ventana de 15 minutos. La documentación de 30 minutos corresponde a batch y no se extrapola. El adaptador usa UUID determinista y tags para reconciliar eventos. | Brevo afirma que aloja/procesa sus bases de datos en UE (OVH Francia/Alemania, Google Cloud Bélgica). La ayuda sitúa el DPA en los Términos de Servicio, pero su anexo actual y la lista vigente de subencargados no pudieron inspeccionarse públicamente. Transferencias y retención quedan por verificar desde la cuenta. | Dominio autenticado, DKIM y DMARC recomendados/esperados; el flujo añade código TXT de titularidad y registros de autenticación. La calidad depende de reputación y métricas; no hay garantía de inbox. Es el candidato de menor complejidad tras el adaptador.
| **Resend** | Gratis: 3.000/mes con límite 100/día y retención 30 días. Pro: 20 USD/mes por 50.000; excedente 0,90 USD por cada bloque de 1.000 si se activa. | `POST /emails`, bearer API key y `Idempotency-Key`; el adaptador ya existe y su clave estable cubre 24 h. Es el esfuerzo técnico menor: configuración/remitente y comprobaciones. | El envío puede salir de Irlanda, pero Resend declara que almacena contenido, registros, webhooks y datos de cuenta en EE. UU. Transferencias cubiertas por DPA/SCC y DPF; DPA prefirmado. Esto no satisface una preferencia de almacenamiento europeo. | SPF/DKIM y DMARC; comparte IP bien mantenida inicialmente, reputación y supresiones administradas. Menor complejidad global dado el código ya presente.
| **Amazon SES** | Plan Essentials publicado: 0,16 USD/1.000 hasta 10 M/mes. La página también ofrece modelo à la carte de 0,10 USD/1.000; selección y cargos dependen de la cuenta/región. | SES v2 regional, SDK/API AWS y firma IAM SigV4. El worker necesitaría un adaptador AWS y configuración IAM/region; estimación 0,5–1,5 días más alta que Brevo. | Se pueden escoger regiones UE como Irlanda/Frankfurt. La región seleccionada no basta para afirmar que todos los datos/metadatos y accesos están exclusivamente en la UE. DPA/SCC de AWS; subencargados aplicables dependen del servicio/región. | DKIM Easy DKIM requiere tres CNAME específicos; SPF/custom MAIL FROM puede requerir MX/TXT. Cada cuenta/región empieza en sandbox: solo destinatarios verificados, 200 mensajes/24 h y 1/s, además de solicitud de acceso de producción. Más trabajo operativo y reputacional.

## Arquitectura local preparada

- Se conserva la outbox transaccional, los 18 `notification_key`, la clave de negocio basada en `source_event_id`, los RPC de claim/complete/fail y se añade el RPC service-role `mark_uncertain`. Los fallos conocidos mantienen hasta seis intentos con backoff.
- El worker sigue recibiendo el contrato neutral `provider.send({ to, subject, html, text, idempotencyKey })`. Se añadió selección de adaptador para `resend` o `brevo`; eventos y plantillas no conocen el proveedor.
- El adaptador Brevo convierte la clave no PII del outbox en UUID determinista para la API; nunca incluye el correo ni otra PII en la clave.
- Si la API individual responde `duplicate_parameter`, el adaptador lo marca incierto: la respuesta exacta está documentada en el material de batch y no se toma como prueba de aceptación para el endpoint individual.
- La guarda `DTI_EMAIL_TRANSPORT_ENABLED !== 'true'` continúa antes de leer credenciales o construir el proveedor. Sin activación no se envía correo.
- El proveedor de QA debe ser uno por entorno. No activar Resend y Brevo simultáneamente.

### Resultado incierto, reintentos y reconciliación

La idempotencia está documentada expresamente para el endpoint individual `POST /v3/smtp/email`; el changelog oficial de esa ruta especifica TTL de 15 minutos. La referencia actual del endpoint no vuelve a especificar el TTL. El TTL de 30 minutos y la respuesta `duplicate_parameter` descritos en otra guía son de batch y no se usan como garantía para el modo individual de Ridaos. [API individual](https://developers.brevo.com/reference/send-transac-email), [changelog de idempotencia individual](https://developers.brevo.com/changelog/2021/11/10), [guía batch](https://developers.brevo.com/docs/heterogenous-versions-batch-emails).

La política ahora distingue resultados: solo un `2xx` prueba aceptación y permite marcar `sent`; `429` es rechazo explícito y sigue el backoff existente; errores de validación permanentes terminan en `failed`; timeout, desconexión, `409`, `5xx`, `duplicate_parameter` o excepción tras iniciar el envío se marcan `uncertain` y no se reintentan automáticamente. Si el worker muere con una fila `processing`, al vencer la concesión de 10 minutos el siguiente claim la marca incierta, nunca la vuelve a enviar. Así la ventana de idempotencia no se usa para inferir un resultado después de expirar.

El adaptador incluye el UUID no personal como tag Brevo y registra ese identificador de reconciliación en logs seguros. El operador puede consultar la vista service-role `dti_notification_attention_queue`, que contiene todas las filas no enviadas (pendientes, reintentos, procesamiento, inciertas y fallidas), y revisar el reporte de eventos transaccionales por tag. Un evento positivo `sent`/`delivered` da evidencia de aceptación; la ausencia de evento no prueba que no se enviara: en ese caso se mantiene `uncertain`, sin reenvío automático. El estado `sent` solo se establece tras una respuesta `2xx`.

Consulta operativa de solo lectura (SQL Editor con acceso autorizado de servicio):

```sql
select id, order_id, source_event_id, notification_key, delivery_status,
       attempt_count, created_at, claimed_at, uncertain_at, last_error_code
from public.dti_notification_attention_queue
order by created_at;
```

La deduplicación del outbox (`source_event_id UNIQUE`) permanece. Los fallos conocidos y rechazados explícitamente siguen con hasta seis intentos y demoras de 60 s, 2, 4, 8 y 16 min (la función fija un máximo de 60 min, no alcanzado con seis intentos). Los intentos inciertos abandonan el flujo automático y requieren reconciliación manual; el reporte Brevo permite buscar por tag y consultar eventos en una ventana de hasta 90 días. La ausencia de coincidencias no autoriza reenvío. La vista deja todas las filas sin `sent` disponibles para operación y auditoría.

## Privacidad contractual: hechos y decisiones del responsable

**Hechos verificados en documentación del proveedor:** Brevo declara alojamiento de bases de datos en la UE. Su ayuda indica que el DPA se encuentra en los Términos de Servicio. No se pudo recuperar el texto contractual vigente ni una lista vigente de subencargados desde la página servida mediante iframe; un PDF histórico no se ha usado como prueba del acuerdo actual. Por tanto, no se puede afirmar aquí que soporte, telemetría y cada subencargado estén exclusivamente en la UE, ni identificar SCC/transferencias del servicio concreto.

**Pendiente de decisión del responsable del tratamiento:** confirmar base jurídica y finalidad de cada aviso; aprobar las categorías de datos y el plazo de retención; revisar, aceptar y archivar el DPA efectivo, el anexo de subencargados y las transferencias aplicables; decidir la respuesta a solicitudes de derechos y la gestión de rebotes/quejas. La recomendación técnica de Brevo no resuelve esas decisiones ni constituye aprobación legal.

Para reconciliar un resultado Brevo incierto: tomar el UUID de correlación del log seguro y buscarlo como tag en el reporte de eventos transaccionales. Un evento positivo puede aportar evidencia de aceptación. Si no hay evento o el reporte no permite concluir, mantener el estado incierto y escalarlo. No cambiarlo a `sent` ni reencolarlo basándose solo en ausencia de resultados.

## Clasificación de las 18 plantillas

Las 18 claves existentes son avisos al cliente. Actualmente no hay plantillas ni eventos de correo exclusivamente operativos; las alertas internas de personal deben seguir fuera de esta outbox cliente hasta que se definan destinatarios, datos permitidos y autorización separados.

| # | Evento/outbox | Destinatario previsto | Contenido mínimo |
|---:|---|---|---|
| 1 | `order_received` | Cliente | Referencia, metros, recepción del pedido |
| 2 | `payment_confirmed` | Cliente | Confirmación de pago sin datos de tarjeta |
| 3 | `payment_failed` | Cliente | Estado pendiente, sin detalles de pago sensibles |
| 4 | `payment_cancelled` | Cliente | Aviso de cancelación |
| 5 | `adaptation_quote_ready` | Cliente | Aviso de presupuesto disponible |
| 6 | `adaptation_quote_approved` | Cliente | Confirmación de aprobación |
| 7 | `adaptation_quote_rejected` | Cliente | Confirmación de rechazo |
| 8 | `artwork_revision_requested` | Cliente | Solicitud de corrección; sin adjuntar arte |
| 9 | `artwork_rejected` | Cliente | Aviso de nueva versión necesaria; sin adjuntar arte |
| 10 | `artwork_technically_approved` | Cliente | Resultado de revisión |
| 11 | `lead_time_confirmed` | Cliente | Plazo confirmado |
| 12 | `production_started` | Cliente | Aviso de inicio de producción |
| 13 | `quality_control_started` | Cliente | Aviso de control de calidad |
| 14 | `production_adjustment_required` | Cliente | Aviso genérico de ajuste, sin notas internas |
| 15 | `ready_for_dispatch` | Cliente | Preparado para envío o recogida |
| 16 | `order_dispatched` | Cliente | Aviso de expedición; referencia de seguimiento solo si está aprobada para el correo |
| 17 | `ready_for_pickup` | Cliente | Aviso de recogida en tienda |
| 18 | `order_picked_up` | Cliente | Confirmación de recogida |

Las plantillas son españolas y aceptan una lista de campos permitidos (referencia, metros, modalidad y referencia de seguimiento). No incluyen teléfono, dirección del cliente, bytes/URL de archivos, comentarios prepress, tokens ni credenciales. No incluir archivos privados o enlaces firmados en correos futuros.

## Revisión DNS pública (solo lectura)

Consulta DNS pública de `ridaosprint.com`, 1-12-2026:

- SPF visible en el apex: `v=spf1 +a +mx +ip4:35.214.193.169 include:ridaosprint.com.spf.auto.dnssmarthost.net ~all`. No se añadió ningún `include` de proveedor ni se puede concluir que autorice Brevo/Resend/SES.
- DMARC visible: `v=DMARC1; p=none; aspf=r; adkim=r;`. Está en observación; no cambiar a `quarantine`/`reject` ni sustituirlo durante la preparación.
- No se identificó un selector DKIM de proveedor en los TXT consultados. DKIM se comprueba por los selectores/CNAME/TXT exactos que entregue el proveedor al configurar el dominio. No se consultaron ni alteraron DNS de subdominios.
- Antes de enviar: elegir un subdominio dedicado de correo (propuesta por decidir, no configurada), revisar MX/SPF existente en el proveedor DNS autoritativo, y añadir únicamente los registros del proveedor autorizados, sin duplicar SPF/DMARC.

## Variables requeridas al activar QA (todavía ausentes/no configuradas)

Comunes:

- `DTI_EMAIL_TRANSPORT_ENABLED=false` durante preparación; cambiar a `true` requiere aprobación explícita para la prueba QA y verificación previa de guardas.
- `DTI_NOTIFICATION_WORKER_TOKEN`: secreto de al menos 32 caracteres para invocar el worker. No guardar en logs ni frontend.
- `DTI_EMAIL_PROVIDER=brevo` (recomendado) o `resend` (alternativa). Es obligatorio y no tiene valor por defecto; un valor ausente o desconocido falla cerrado. No usar otro valor.
- `DTI_EMAIL_FROM`: dirección de remitente cuyo dominio haya sido aprobado y autenticado.

Elegir una sola credencial según proveedor:

- Brevo: `BREVO_API_KEY` (clave de API transaccional con alcance mínimo disponible).
- Resend: `RESEND_API_KEY`.
- SES: pendiente de soporte; se recomienda identidad/rol IAM de alcance mínimo en lugar de guardar claves de larga duración. Requiere `AWS_REGION` y autenticación SigV4.

Además, QA necesita remitente verificado, credencial de proveedor secreta solo en QA, DPA/subencargados revisados, política de retención decidida y prueba de DNS DKIM/SPF/DMARC. La configuración actual de transporte no se ha cambiado y no contiene una clave nueva.

## Único escenario sintético elegido (no ejecutado)

Renderizar `order_received` en memoria con referencia ficticia `DTI-QA-0001`, 1 m, recogida, y un destinatario de prueba designado expresamente antes de activar envíos. No crear pedido/outbox en Supabase ni llamar al proveedor durante esta preparación. La prueba futura debe verificar asunto/cuerpo español, ausencia de PII innecesaria/archivo, aceptación por el proveedor, registro del resultado y comportamiento ante repetición de la misma clave.

## Bloqueos para activación QA

1. Verificar en una prueba QA expresamente autorizada que el endpoint individual acepta `headers.idempotencyKey`, devuelve el duplicado esperado y que el tag permite reconciliar; la documentación oficial del endpoint/cambio de idempotencia respalda el campo, pero falta la observación operativa real.
2. Revisar la versión efectiva del DPA, subencargados y transferencias desde la cuenta Brevo; la ayuda remite a los Términos, pero esta inspección no obtuvo el anexo actual ni la lista vigente de subencargados.
3. Decidir y autorizar remitente/subdominio, publicar DNS y verificar DKIM/SPF/DMARC. No realizado.
4. Configurar secretos únicamente en Supabase QA y comprobar identidad exacta del proyecto. No realizado.
5. Obtener aprobación específica para activar el flag y enviar el único correo de prueba. No realizado.
6. Confirmar política de retención y revisión de rebotes/quejas antes de habilitar tráfico de clientes.

## Fuentes oficiales consultadas

- Brevo: [residencia de datos](https://help.brevo.com/hc/en-us/articles/360001005510-Data-storage-location), [planes y precios](https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans), [API individual](https://developers.brevo.com/reference/send-transac-email), [idempotencia endpoint individual: 15 minutos](https://developers.brevo.com/changelog/2021/11/10), [idempotencia batch: 30 minutos](https://developers.brevo.com/docs/heterogenous-versions-batch-emails), [reporte de eventos y filtros por tag](https://developers.brevo.com/reference/get-email-event-report), [ubicación del DPA](https://help.brevo.com/hc/en-us/articles/15403782599570-Where-can-I-find-the-Data-Processing-Agreement-DPA), [autenticación de dominio](https://help.brevo.com/hc/en-us/articles/12163873383186-Authenticate-your-domain-with-Brevo-Brevo-code-DKIM-DMARC), [entregabilidad](https://help.brevo.com/hc/en-us/articles/360020418259-Best-practices-for-email-deliverability/).
- Resend: [precios](https://resend.com/pricing), [GDPR/residencia y transferencias](https://resend.com/security/gdpr), [DPA](https://resend.com/legal/dpa), [subencargados](https://resend.com/legal/subprocessors).
- AWS SES: [precios](https://aws.amazon.com/ses/pricing/), [API v2](https://docs.aws.amazon.com/ses/latest/APIReference-V2/), [regiones](https://docs.aws.amazon.com/ses/latest/dg/regions.html), [sandbox](https://docs.aws.amazon.com/ses/latest/dg/request-production-access.html), [DPA y GDPR](https://aws.amazon.com/compliance/gdpr-center/), [subencargados](https://aws.amazon.com/compliance/sub-processors/).
