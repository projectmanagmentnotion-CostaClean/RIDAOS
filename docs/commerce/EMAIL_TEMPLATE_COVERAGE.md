# RIDAOS Commerce V2 — cobertura de plantillas de email

Estado: inventario de código local. No acredita entregas, disparadores operativos ni aprobación legal.

## Leyenda

- **Renderer local**: el HTML/texto puede construirse, pero no se entrega.
- **Canónico DTI**: plantilla compartida existente en `supabase/functions/_shared/dtiNotifications.mjs`; su presencia no demuestra que un evento real la reclame o envíe.
- **Pendiente**: falta plantilla, integración o evidencia operativa explícita.
- Brevo continúa `WAITING_PROVIDER`; transporte y campañas siguen desactivados.

## Matriz

| Necesidad V2 | Evidencia actual | Estado / límite |
|---|---|---|
| Bienvenida de cuenta | `src/features/email-experience/customerWelcomeDraft.mjs` | Renderer transaccional local; `sendable: false`. Cuenta/auth cliente no implementada. |
| Confirmación de pedido | `order_received`, `payment_confirmed` DTI; `order_received` en renderer Commerce | Canónico DTI y vista previa universal local; no se presupone que una fila de outbox se procese. |
| Recepción del archivo | `artwork_received` en renderer Commerce | Vista previa local; falta evento genérico server-side de carga/validación. No se confunde recepción con validación. |
| Revisión técnica / cambios | `artwork_revision_requested`, `artwork_rejected`, `artwork_technically_approved` DTI; `artwork_review` Commerce | DTI canónico; vista previa Commerce no enviable. Entrega no verificada. |
| Aprobación de diseño | `artwork_technically_approved` DTI; `artwork_approved` Commerce | La aprobación técnica no equivale a aceptación del cliente ni confirma producción. Vista previa universal local. |
| Presupuesto | `adaptation_quote_ready`, `adaptation_quote_approved`, `adaptation_quote_rejected` DTI; `quote_ready` Commerce | DTI canónico; preview Commerce local. La aceptación y el pago siguen siendo estados distintos. |
| Pago | `payment_confirmed`, `payment_failed`, `payment_cancelled` DTI; `payment_confirmed` Commerce | Canónico DTI y preview local; no certifica Stripe ni webhooks por sí solo. |
| Producción | `production_started`, `lead_time_confirmed`, `quality_control_started`, `production_adjustment_required` DTI; `production_started` Commerce | DTI canónico; preview Commerce exige evento server-side real antes de envío. |
| Envío y recogida | DTI `ready_for_dispatch`, `order_dispatched`, `ready_for_pickup`, `order_picked_up`; preview Commerce de despacho/recogida | Transporte apagado; vistas previas sin tracking ni ubicación inventados. Proveedor pendiente. |
| Agradecimiento | `order_picked_up` DTI; `thank_you` Commerce | Cubierto por estado de recogida DTI y preview universal independiente; sin envío. |
| Novedades RIDAOS Club | `club_news` en `marketingEmailDrafts.mjs` | Renderer marketing local, exige URL HTTPS de baja y consentimiento; no enviable. Club no operativo. |
| Cumpleaños | `birthday` en `marketingEmailDrafts.mjs` | Renderer marketing local, exige URL HTTPS de baja y consentimiento; sin recompensa o economía inventada. |

## Controles observados

- Existe `#/dev/email-previews` durante desarrollo local y en el alias exacto de Preview `ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app`, para recorrer los once borradores ficticios y comparar HTML/texto. El proyecto Vercel confirma SSO para todos los deployments salvo dominios personalizados; el guard de aplicación rechaza otros hostnames, incluidos Production y el dominio público. No tiene acceso a proveedor ni persistencia.
- El selector ofrece 390 px móvil y 600 px escritorio. En la Preview SSO revisada a 390 × 844 CSS px, el modo móvil se ajustó al panel disponible (337 px); escritorio conservó 600 px en scroll interno. El documento permaneció en 375 px sin overflow.
- Marketing se separa del renderer transaccional DTI y de la bienvenida de cuenta.
- Los dos borradores de marketing declaran `requiresConsent: true`, exigen una URL HTTPS en el origen configurado y la ruta `/marketing/baja` o `#/marketing/baja`, y `sendable: false`.
- El guard de URL no verifica ni registra el consentimiento ni ejecuta la baja; esas operaciones requieren un contrato server-side y evidencia de persistencia/ownership.
- La bienvenida declara `requiresMarketingConsent: false`, `sendable: false` y no se vincula a Auth.
- `commerceTransactionalDrafts.mjs` incluye once variantes genéricas, exige en el resultado un evento server-side, declara `sendable: false` y no se conecta a transporte.
- El módulo DTI es la fuente canónica de estados DTI; no se copió para crear una segunda cola.
- La existencia de una ruta de baja o un renderer no demuestra persistencia del consentimiento, lista de exclusión, activación de la retirada ni entrega real. Las piezas DTI de marketing existentes requieren evaluación separada antes de reutilizarlas en Commerce V2.
- `tests/commerceTransactionalDrafts.test.mjs` comprueba la lista completa de once plantillas, `sendable: false`, separación del consentimiento comercial, requerimiento de evento server-side, estructura responsive/claro-oscuro y escape/límites de campos de entrada. Son pruebas de contrato del HTML generado; no sustituyen la inspección en clientes de correo reales.

## Gates abiertos

1. Conectar vistas previas genéricas solo después de aprobar contrato de eventos y resolver ownership de pedidos/archivos.
2. No activar consentimiento, campañas ni bajas de Commerce sin política publicada/aprobada y mecanismo de persistencia verificado.
3. Confirmar con evidencia qué funciones server-side disparan las notificaciones DTI antes de llamar a cualquier plantilla “operativa”.
4. No conectar proveedores mientras Brevo permanezca `WAITING_PROVIDER`.
