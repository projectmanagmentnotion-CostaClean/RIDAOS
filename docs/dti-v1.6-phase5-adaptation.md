# RIDAOS DTI V1.6 — Fase 5: adaptación y presupuesto

Revisión desde `774527a3ff4682e33d5ecd01ed3ccec3376685d6` en `feat/dti-performance-lab-v1-6`.

## Pantalla 10 — solicitud

- Integrada en el paso de adaptación del configurador existente; conserva el precio oficial de 35 €/hora + IVA y comunica que el presupuesto debe aprobarse antes de pagar.
- El paso existente solicita ahora descripción (10–2000 caracteres) y consentimiento explícito para utilizarla junto con el arte ya seleccionado al valorar la adaptación. No crea una segunda subida ni solicita un consentimiento de marketing. El correo se toma del checkout.
- La migración de QA persiste `adaptation_brief`, la fecha de consentimiento generada por servidor y su versión; la petición las incluye en la huella idempotente. La lectura del brief solo se devuelve tras verificar la propiedad o el token invitado del pedido. Los pedidos antiguos siguen siendo legibles y se identifican sin consentimiento registrado.
- **Estado: PASS de integración prevista; pendiente de verificación remota tras migrar y desplegar la Edge Function DTI Orders en QA.** La referencia sigue siendo el archivo principal, tal como comunica el configurador.

## Pantalla 11 — presupuesto

- `DtiAdaptationQuoteCard` reutilizada en Checkout y Detalle del pedido. Lee horas, tarifa, versión, base imponible, IVA, total, fecha y estado de `dti-orders`; no inventa cotizaciones ni usa los importes de demostración del HTML Stitch.
- Presenta “pendiente de valoración” únicamente si el pedido remoto confirma `adaptationRequested` y todavía no hay cotización. Aceptar/rechazar solo aparecen cuando el servidor devuelve `awaiting_customer_approval`.
- La decisión llama al endpoint existente `dti-adaptation-quotes` con el token de invitado del pedido; el backend conserva su comprobación de ownership y la decisión persistente existente. Doble clic/reintento visual queda bloqueado mientras se procesa.
- El pedido canónico del backend ya incluye la cotización aprobada en `total_cents`; Checkout y Detalle validan ese importe contra producto + envío + quote para evitar sumarlo dos veces. Aprobar el presupuesto no aprueba técnicamente el archivo ni autoriza producción.
- **Estado: PASS de integración visual y flujo fuente; BLOCKED como operación real nueva**, porque no se consultó Supabase ni se ejecutó una decisión en un pedido real.

## Seguridad y alcance

- No se modifican datos de pedidos, pagos, Production, `main`, DNS ni Stripe. El único cambio remoto aprobado es esquema y Edge Function en Supabase QA `uzldkpnenmfjfwqfkhre`.
- La prueba de navegador usa una cotización sintética claramente rotulada y una respuesta interceptada en localhost; se bloquearon peticiones a Supabase y Stripe. No crea pedido, presupuesto real ni PaymentIntent.
- Las acciones del componente usan el endpoint existente; las pruebas del backend siguen siendo regresiones de fuente, no una nueva prueba E2E contra QA.
- El transporte de correo permanece desactivado. Safari/iPhone físico sigue reservado para QA final.

## Verificación local de Fase 5

El script `scripts/dti-cart-checkout-viewport-check.mjs` valida configurador, carrito, campos de checkout y la tarjeta de adaptación a 375, 390, 393 y 430 px; comprueba áreas táctiles de 48 px, desbordamiento, total (base/IVA/total), estados pendiente/aprobado/rechazado, rechazo sin acción posterior, paso del token invitado a la función local de prueba y doble clic con una sola solicitud. Bloquea Supabase/Stripe y escribe capturas solo en directorio temporal, dejando intactas las capturas de evidencia existentes.

El siguiente paso es verificar la migración y el contrato desplegado en Supabase QA, sin crear pedidos ni pagos. La carga de otro adjunto de briefing permanece fuera de esta versión; el brief se vincula al arte principal.
