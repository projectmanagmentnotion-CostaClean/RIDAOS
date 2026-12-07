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
- La sonda local fija `X-Sib-Sandbox: drop`, un destinatario `.invalid`, no invoca worker/outbox y descarta cuerpos de respuesta. Sus 3 pruebas con `fetch` simulado no son una certificación remota. La única llamada remota autorizada aún está bloqueada por falta de evidencia contractual y credencial dedicada comprobada.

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
