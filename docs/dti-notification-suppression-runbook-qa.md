# DTI QA — aplicación futura de supresiones históricas

**No ejecutar ahora.** Esta guía se preparó para el proyecto Supabase QA `uzldkpnenmfjfwqfkhre`. La migración genérica crea el mecanismo, pero no contiene ni asigna IDs históricos. No debe aplicarse a Production.

## Preflight de solo lectura (2026-12-04)

- Supabase identifica el proyecto como `Ridaos DTI QA` (`uzldkpnenmfjfwqfkhre`), PostgreSQL 17.12. La migración no está en el historial y todavía no existen la tabla ni la columna de supresión.
- Las cuatro filas listadas abajo existen exactamente una vez; todas están `pending`, con `sent_at IS NULL`, `attempt_count=0` y `claimed_at IS NULL`. Pertenecen solo a los dos pedidos listados, que son los dos únicos pedidos que devuelve el proyecto.
- **Falta confirmar que los destinatarios sean ficticios.** Aunque la evidencia E2E previa describe los pedidos/arte como pruebas QA, ambos registros son pedidos guest, no tienen la clave idempotente sintética canónica `dti-qa-e2e-`, no usan `@example.invalid` y no tienen `adaptation_requested=true`. No se exponen aquí direcciones. Mantener el transporte desactivado y no aplicar la migración ni insertar supresiones hasta confirmar que los dos destinatarios son datos de prueba o decidir expresamente su supresión pese a esa incertidumbre.
- La cuenta de actor indicada en el procedimiento tenía en el momento de la comprobación únicamente `manage_notifications`. Revalidar justo antes de cualquier aplicación y registrar el UUID de quien la autoriza.
- El outbox no contiene filas `processing` y no hay filas con reclamación reciente; la consulta de logs no mostró invocaciones del worker en los últimos 15 minutos. Supabase MCP no ofrece aquí una consulta de invocaciones Edge activas ni lectura del valor de secretos: el código desplegado está fail-closed si `DTI_EMAIL_TRANSPORT_ENABLED` no es exactamente `true`, pero **no se pudo verificar que el secreto remoto siga en `false`**. Confirmarlo en el panel QA antes de aplicar; no invocar el worker como prueba.

## IDs QA identificados

Cada ID siguiente es el identificador real de una fila de `public.dti_notification_outbox`; se debe enlazar directamente a la tabla de supresiones, nunca inferir por nombre del cliente, evento o asunto.

| Outbox ID | Order ID | Evento | Estado observado |
|---|---|---|---|
| `cfe303b5-7b0f-4c7b-9a53-0d3c1fa709cf` | `14263bdd-ea02-4848-a61d-1f920dce5b1b` | `order_received` | `pending` |
| `a9595640-7ab4-4813-8d43-b8d7a438299f` | `14263bdd-ea02-4848-a61d-1f920dce5b1b` | `payment_failed` | `pending` |
| `aa4332fb-7476-4356-bae6-bf763b433354` | `917f2234-05ec-41cf-b633-1d227cba5766` | `order_received` | `pending` |
| `81f9c3b1-44bc-4675-97a1-887ed06b2d0b` | `917f2234-05ec-41cf-b633-1d227cba5766` | `payment_confirmed` | `pending` |

La documentación E2E previa clasifica los pedidos/archivos como pruebas QA; sin embargo, los registros no pasan los marcadores actuales de synthetic (`dti-qa-e2e-` y `@example.invalid`). Por tanto no se ha probado que sus destinatarios sean ficticios. Uno tiene un pago Stripe TEST fallido y el otro un pago Stripe TEST exitoso. No modificar ni borrar pedidos, PaymentIntents/eventos Stripe, eventos de pedido ni arte.

## Procedimiento cuando se autorice la aplicación

1. Verificar de nuevo que el destino es QA `uzldkpnenmfjfwqfkhre`, el worker está detenido y el transporte continúa en `false`. Revisar el estado de cada outbox ID, que siga `pending`/sin `sent_at`, y que la cuenta operadora conserve `manage_notifications`.
2. Aplicar una sola vez, mediante `supabase_apply_migration`, con `project_id='uzldkpnenmfjfwqfkhre'`, `name='dti_notification_suppression'` y el contenido íntegro de `20261204154708_dti_notification_suppression.sql`. No contiene IDs de estos pedidos y no inserta supresiones.
3. Consultar `supabase_list_migrations` y registrar la versión remota que generó Supabase. El MCP actual no acepta una versión: su llamada solo recibe `project_id`, `name` y `query`. Renombrar el archivo local a `<VERSION_DEVUELTA>_dti_notification_suppression.sql`, comprobar que el SHA-256 del contenido sigue siendo el mismo y crear un commit/push fast-forward de ese ajuste solo en la rama feature. No volver a llamar `apply_migration` para corregir el nombre ni editar manualmente el historial remoto.
4. Solo cuando se haya confirmado que los destinatarios son datos sintéticos, la seguridad de transporte esté verificada y el estado de las cuatro filas se mantenga, en una transacción SQL ejecutada por una persona autorizada, invocar `dti_private.suppress_dti_customer_notification` una vez por ID. El actor se registra en `actor_user_id`; usar la cuenta autorizada vigente y no una identidad de sistema genérica. Usar `reason_code='qa_synthetic_historical_fixture'`, `evidence_reference='dti-qa-fixtures-2026-12-04'` y una clave de operación única por ID:

```sql
begin;

select dti_private.suppress_dti_customer_notification(
  'cfe303b5-7b0f-4c7b-9a53-0d3c1fa709cf', '<AUTH_UUID_AUTORIZADO>',
  'qa_synthetic_historical_fixture', 'dti-qa-fixtures-2026-12-04',
  'qa-suppress-cfe303b57b0f4c7b9a530d3c1fa709cf'
);
select dti_private.suppress_dti_customer_notification(
  'a9595640-7ab4-4813-8d43-b8d7a438299f', '<AUTH_UUID_AUTORIZADO>',
  'qa_synthetic_historical_fixture', 'dti-qa-fixtures-2026-12-04',
  'qa-suppress-a95956407ab448138d43b8d7a438299f'
);
select dti_private.suppress_dti_customer_notification(
  'aa4332fb-7476-4356-bae6-bf763b433354', '<AUTH_UUID_AUTORIZADO>',
  'qa_synthetic_historical_fixture', 'dti-qa-fixtures-2026-12-04',
  'qa-suppress-aa4332fb74764356bae6bf763b433354'
);
select dti_private.suppress_dti_customer_notification(
  '81f9c3b1-44bc-4675-97a1-887ed06b2d0b', '<AUTH_UUID_AUTORIZADO>',
  'qa_synthetic_historical_fixture', 'dti-qa-fixtures-2026-12-04',
  'qa-suppress-81f9c3b144bc467597a1887ed06b2d0b'
);

-- Validate before committing: exactly four active suppression rows,
-- all four original rows still pending and still without sent_at.
select id, order_id, delivery_status, sent_at, send_suppressed_at
from public.dti_notification_outbox
where id in (
  'cfe303b5-7b0f-4c7b-9a53-0d3c1fa709cf',
  'a9595640-7ab4-4813-8d43-b8d7a438299f',
  'aa4332fb-7476-4356-bae6-bf763b433354',
  '81f9c3b1-44bc-4675-97a1-887ed06b2d0b'
)
order by id;

select outbox_id, action, reason_code, actor_user_id, evidence_reference, operation_key, occurred_at
from dti_private.dti_notification_suppressions
where outbox_id in (
  'cfe303b5-7b0f-4c7b-9a53-0d3c1fa709cf',
  'a9595640-7ab4-4813-8d43-b8d7a438299f',
  'aa4332fb-7476-4356-bae6-bf763b433354',
  '81f9c3b1-44bc-4675-97a1-887ed06b2d0b'
) and action = 'suppressed';

-- Commit only after confirming 4/4 rows above have the expected order, pending
-- status, NULL sent_at, and non-NULL send_suppressed_at/audit provenance.
commit;
```

If any ID is missing, has a different order, is no longer pending, already has `sent_at`, or already has an unexpected suppression, abort the transaction and investigate. Do not repair by changing delivery state. The functions are idempotent for an identical operation key/payload; operation-key reuse with different values is rejected.

## Post-application verification gate

- Confirm exactly four `action='suppressed'` audit entries tied to the four outbox IDs and authorized actor; history rows are append-only.
- Confirm all four remain `delivery_status='pending'`, `sent_at IS NULL`, `attempt_count=0`; only `send_suppressed_at` is set.
- Keep the worker stopped and transport disabled. If checking the claim RPC in QA, do it only in a transaction on a verified QA database connection: inspect returned IDs and immediately `ROLLBACK`; never commit claimed rows. Do not invoke `dti-notification-worker`. This prevents unrelated eligible rows from remaining in `processing` after the check.
- Only after this gate passes may a separate activation plan be considered. This migration alone does not turn on email transport, configure Brevo, or schedule a worker.

## Nota de versionado MCP

La herramienta `apply_migration` no expone un argumento `version`; Supabase asigna el timestamp al ejecutar. La interfaz actual (`project_id`, `name`, `query`) aparece en el [código del MCP de Supabase](https://github.com/supabase/mcp/blob/main/packages/mcp-server-supabase/src/tools/database-operation-tools.ts); el [issue #241](https://github.com/supabase/mcp/issues/241) documenta que la versión remota puede no coincidir con el prefijo del archivo local y requiere reconciliar ese nombre.
