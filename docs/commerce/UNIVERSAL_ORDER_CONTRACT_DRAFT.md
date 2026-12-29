# RIDAOS Commerce V2 — contrato universal de pedido (borrador local)

Estado: diseño de trabajo, sin aprobación comercial ni técnica final. No aplicar migraciones ni desplegar.

## Evidencia del código actual

- El cliente tiene un carrito persistente compartido (`useCartStore`) con varias líneas y configuraciones.
- El checkout DTI-only rechaza más de una línea (`hasOnlyOneDtiLine` en `src/pages/Checkout.tsx`).
- El endpoint/función `dti-orders` calcula una sola configuración DTI, valida contacto y entrega en servidor y crea una fila DTI idempotente mediante `dti_create_order`.
- Adaptación profesional tiene presupuesto separado, aprobación requerida antes del pago y datos propios de cotización.
- No se ha encontrado un contrato server-side genérico que convierta el carrito completo en pedido y pago con múltiples líneas.
- Existe `supabase/functions/_shared/commerceCartPricing.mjs` y la Edge Function local `supabase/functions/commerce-cart-pricing/index.ts` como preflight de precios para DTI Innuro y Sticker Lab. El handler acepta únicamente POST/OPTIONS desde orígenes CORS exactos, limita el cuerpo a 16 KiB, responde sin caché y no crea pedidos, no persiste ni prepara pagos; siempre devuelve `paymentEligible: false`. Ahora calcula una sola entrega peninsular de 5 € IVA incluido para cestas DTI/Sticker admitidas y devuelve `dispatchAfterAllLinesReady` para líneas múltiples. `verify_jwt = false` se limita a este cálculo público y read-only; CORS no se considera autenticación ni control de autorización. No equivale al contrato universal transaccional.
- `src/features/cart/utils/commerceCartPricingRequest.mjs` construye un DTO mínimo para ese contrato con ID de producto, opciones y cantidad de línea; no incluye precio calculado localmente, información de contacto, notas ni metadatos de archivos. La cantidad de línea se valida y multiplica server-side antes de conocer el total.
- `src/features/cart/utils/commerceCartPricingClient.mjs` añade el cliente HTTP tipado para esa Edge Function, restringe la URL a Supabase HTTPS o localhost, omite cookies, usa `no-store`, aplica timeout y rechaza respuestas inválidas. Está conectado de forma optativa al checkout genérico antes del guardado de demostración local, únicamente si ambas variables públicas de Commerce están presentes y la cesta cabe en las reglas soportadas.
- **Candidato local no desplegado:** `supabase/functions/commerce-orders/` añade una operación server-side que vuelve a calcular el carrito con el mismo motor, requiere contacto/facturación/entrega y aceptaciones de versiones legales configuradas por servidor, genera precios inmutables de líneas, usa una clave de idempotencia UUID y una clave de recuperación invitada para derivar un token HMAC. La petición ahora transporta también los identificadores exactos de las versiones legales mostradas; el servidor compara ambas con su configuración antes de persistir y responde `409 legal_version_mismatch` si cambiaron. `src/features/cart/utils/commerceOrderClient.mjs` solo apunta al proyecto QA/local, rechaza claves privilegiadas y omite cookies; aún no está conectado al checkout. La migración local `20261228120000_commerce_orders_v1.sql` introduce tablas aisladas `commerce_orders` y `commerce_order_lines`, sin alterar `dti_orders`; su RPC escribe pedido y líneas en una transacción, solo puede invocarse desde `service_role`, deja pago `unpaid` y bloquea acceso directo por RLS. El candidato no está desplegado y no se aplicó.

## Principios propuestos

1. El cliente envía identificadores de producto, opciones, cantidades, referencias de archivos y aceptaciones; nunca se confían precios, impuestos, descuentos, plazos ni estados de pago enviados desde el navegador.
2. Una operación server-side valida versión y disponibilidad de cada producto, reconstruye las opciones permitidas, calcula importes en céntimos, IVA, cupones autorizados y entrega antes de persistir.
3. La petición completa tiene clave de idempotencia. Una repetición con el mismo contenido devuelve el resultado previo; usar la misma clave con contenido distinto produce conflicto.
4. Pedido, líneas, presupuestos y pagos guardan una instantánea inmutable de las reglas y precios aplicados para poder explicar el total posteriormente.
5. Se conserva el modelo DTI certificado tras una capa de compatibilidad. Ningún cambio debe reescribir ni reinterpretar pedidos DTI existentes.

## Forma conceptual (no es un esquema aprobado)

- **Order:** cliente/propietario o credencial invitada, moneda, datos fiscales/de contacto, modalidad de entrega, subtotal, IVA por tipo, cupón, total, clave/hash de idempotencia y estado agregado.
- **Order line:** `order_id`, tipo y versión de producto, configuración validada, cantidad/unidad, subtotal/IVA, reglas de producción y estado individual.
- **Quote:** línea/pedido referenciado, revisión/versionado, importe, IVA, estado pendiente/aprobado/rechazado y evidencia de aceptación. Un presupuesto pendiente impide el PaymentIntent correspondiente.
- **Artwork:** referencia privada asociada a línea y titular del pedido; cada versión conserva validación y aceptación separadas. Acceso mediante autorización de ownership/staff, sin URL pública.
- **Payment:** importe y moneda calculados en servidor, proveedor, clave de idempotencia, referencia y estado reconciliado por webhook firmado. No se refleja “pagado” por retorno del cliente.
- **Fulfilment:** preparación/entrega por línea o grupo compatible. El estado global no puede ocultar una línea pendiente de revisión ni prometer que el transporte está incluido en la preparación.

## Reglas que debe resolver el contrato

- Confirmar en una transacción que todos los productos aceptan la cesta antes de crear pedido o PaymentIntent.
- Bloquear precios caducados, configuración no reconocida, archivo sin validar/aceptar y presupuestos sin aprobación.
- **Aprobado por el propietario el 2026-12-28:** cesta DTI + Sticker Lab con un único envío peninsular de 5 € IVA incluido, despachado cuando estén preparadas todas las líneas. Recogida en taller gratuita; los plazos de preparación se mantienen por línea y el transporte se suma aparte.
- El cálculo de una cesta mixta no implica que exista un contrato de pago operativo: no se crea PaymentIntent y el preflight mantiene `paymentEligible: false`. Un pedido/pago real aún debe validar archivo, presupuesto, aceptación e idempotencia de forma atómica en servidor.
- Mantener estados por línea para arte, presupuesto y producción. Los eventos externos son idempotentes y quedan auditados.
- No asociar pedidos invitados a una cuenta por coincidencia de email. La vinculación requiere prueba de posesión de la credencial invitada o autenticación/claim explícito.
- Aplicar RLS/ACL de mínimo privilegio a pedidos, líneas, presupuestos y archivos; el navegador no obtiene acceso directo a tablas privadas.

## Estado y decisiones antes de implementación remota

1. **Sticker Lab V1.1:** especificación comercial aprobada y archivada en `STICKER_LAB_V1_1_APPROVED_SPEC.md`; el calculador local implementa precios y límites, pero la Edge Function de precios aún no está desplegada ni conectada al endpoint de creación de pedidos.
   - El preflight HTTP local y su serializador cliente solo componen los calculadores existentes y rechazan configuraciones no reconocidas. El checkout puede invocarlo de forma optativa con `VITE_COMMERCE_SUPABASE_URL` y `VITE_COMMERCE_SUPABASE_ANON_KEY`; esas variables no están configuradas ni verificadas. El runtime rechaza destinos remotos distintos de `uzldkpnenmfjfwqfkhre.supabase.co`; localhost se admite solo para desarrollo. La Edge Function no está desplegada. En servidor usa `COMMERCE_ALLOWED_ORIGINS`, `SUPABASE_URL` y, opcionalmente, `COMMERCE_ALLOWED_ORIGINS_EXTRA`; falta definir/verificar valores y origen por entorno antes del despliegue.
2. **Resuelto:** política comercial de entrega mixta DTI + Sticker descrita arriba. **Candidato local preparado:** transacción inicial de pedido/líneas con idempotencia y snapshots. **Pendiente:** validación de SQL en Postgres, historial/ownership de archivos, estados por línea y grupo de despacho, adaptación/cotizaciones y confirmación de eventos de expedición. El candidato de creación deja el pedido impago y no crea PaymentIntent.
3. **Pendiente:** decisión de cuenta/guest ownership, facturación particular/empresa, retención y acceso a archivos.
4. **Pendiente:** revisión de compatibilidad con datos y migraciones DTI existentes y prueba de rollback en QA.
5. **Pendiente:** revisar y ejecutar las pruebas de contrato SQL en una instancia local aislada, completar rate limiting y abuso de guest checkout, integrar el endpoint solo en QA, verificar RLS/ownership y probar rollback. Para cualquier ejecución remota futura hacen falta `COMMERCE_ORDER_CREATION_ENABLED=true`, `COMMERCE_GUEST_TOKEN_SECRET` (32+ caracteres), `COMMERCE_CHECKOUT_TERMS_VERSION`, `COMMERCE_PRIVACY_NOTICE_VERSION` y allowlist CORS exacta. Ninguna variable fue configurada aquí. La migración permanece sin aplicar hasta revisión y autorización QA específica.
6. **Pendiente legal/operativo:** definir versiones aprobadas y publicadas para términos y aviso de privacidad. El endpoint responde `legal_configuration_required` si falta cualquiera; los nombres `qa-terms-v1` y `qa-privacy-v1` de pruebas son fixtures sintéticos y no son documentos legales publicados. Falta integrar los checkboxes al checkout y vincularlos a documentos aprobados. Aunque el contrato comprueba igualdad de versiones, aún no demuestra qué contenido se mostró al usuario porque la página legal sigue siendo un esquema informativo.

## Alcance y límites

Esta nota no autoriza migraciones, cambios de esquema remotos, datos, RLS remoto, pagos, contratos ni activación comercial. No cambia la función DTI existente ni hace que Sticker Lab esté disponible al público. No se conectó la nueva ruta al frontend y no se desplegó ninguna función.

- **Privacidad del carrito (local):** la persistencia Zustand usa versión 3 y sanitiza tanto escrituras nuevas como migraciones desde formatos anteriores. Retiene selecciones allowlisted del catálogo y estimaciones; omite nombres/metadatos de archivos, notas, briefs libres, aceptación y resultados de revisión. Después de recargar se requiere volver a adjuntar arte y completar adaptación/consentimiento.

## Continuidad — 2026-12-28 (candidato local de subida privada por línea)

- **Preparado localmente:** `commerce-artwork` acepta un archivo por línea de un pedido Commerce propiedad de la cuenta autenticada o protegido por token de invitado, valida el arte en servidor, calcula SHA-256, aplica idempotencia por clave y guarda metadatos/evento en tablas separadas. Los objetos usan el bucket privado DTI existente y una ruta determinista que no contiene el nombre original. No se devuelven rutas ni URL firmadas.
- **Preparado localmente:** `commerce-artwork-access` verifica ownership de pedido, línea y versión antes de crear una URL firmada de 45 segundos para el bucket privado. Está apagado por defecto y requiere una bandera QA del servidor y una bandera QA separada en el cliente. El historial solo expone el UUID de versión allowlisted; no incluye URL, ruta de Storage ni nombre original.
- **Preparado localmente:** `commerce-artwork-accept` registra, mediante un evento único e idempotente por versión, la confirmación del cliente sobre el arte entregado. Auth o token invitado se valida contra el pedido y la versión; la aceptación no cambia revisión técnica, pago ni producción. La migración, función y UI QA permanecen apagadas/no desplegadas.
- **Concurrencia:** la subida de Storage declara `upsert: false`. Si un reintento concurrente encuentra el objeto ya creado, la función no elimina ese objeto; la base de datos conserva una unicidad por clave y versión por línea.
- **Revisión técnica:** PNG/PDF pueden quedar en validación inicial aprobada según el validador DTI existente; AI/PSD/SVG/CDR y otros casos sujetos a revisión quedan en `manual_review`. La carga no registra aceptación del cliente, no aprueba revisión profesional, no habilita pago ni cambia estado a producción.
- **Cliente:** `commerceArtworkUploadClient.mjs` solo permite el proyecto QA dedicado o Supabase local, usa clave pública, limita tamaño a 20 MiB, separa Auth de token de invitado, omite cookies, no expone el token en la respuesta y requiere la misma clave para reintentar.
- **Preflight:** los handlers de pedido y archivo responden a `OPTIONS` con 204 sin cuerpo, compatible con la API Fetch.
- **Persistencia candidata:** `20261228130000_commerce_artwork_ownership_v1.sql` exige que `dti-artwork` ya sea privado y de al menos 20 MiB, crea tablas de historial/eventos sin políticas de cliente y otorga operaciones solo a `service_role`. No se aplicó.
- **Configuración:** la función está registrada localmente con `verify_jwt = false` porque acepta control de ownership de invitado; el handler exige una allowlist CORS exacta, autentica bearer tokens con Supabase Auth cuando se usa cuenta y compara el hash del token invitado. `COMMERCE_ARTWORK_UPLOAD_ENABLED` permanece ausente/desactivado por defecto.
- **Verificación local:** pruebas focalizadas de los candidatos de pedido/archivo **39/39 PASS**; suite completa **311/311 PASS**; lint PASS; build PASS (554 módulos); `git diff --check` PASS con avisos LF/CRLF en tres archivos previos.
- **Límites:** no se ejecutó el SQL en Postgres, no se desplegaron funciones, no se verificó Storage/RLS real ni hubo llamada remota. No hay rate limiting ni flujo completo de aceptación de arte. La descarga firmada y el historial de cuenta están preparados como candidatos locales, pero no se verificaron contra Auth/Storage/CORS reales ni están habilitados. La subida y la creación universal de pedido siguen sin conectarse al checkout. Es una candidata local, no una operación lista para clientes.

## Continuidad — 2026-12-28 (estado privado de pedidos)

- **Preparado localmente:** `commerce-order-status` permite a una cuenta consultar hasta 20 pedidos cuyo owner deriva de `auth.getUser()` y consultar un pedido invitado con el token de acceso en un header. Un token incorrecto y un pedido ajeno comparten la misma respuesta 404.
- El resumen contiene estados, importes, líneas y metadatos de las últimas 10 versiones de archivo por línea en vista de pedido. Omite PII de contacto/facturación/dirección, hash del token, nombre original, rutas de Storage y URL firmadas. La operación separada `commerce-artwork-access` puede generar un enlace de descarga temporal tras comprobar ownership, pero sigue apagada y pendiente de validar en QA real.
- **Cliente:** restringido al proyecto Supabase QA dedicado o local; usa clave pública, `credentials: omit`, `no-store` y reconstrucción del DTO mediante campos allowlisted.
- **Límites:** no hay paginación, integración en Mi Cuenta, descarga protegida ni validación Auth/CORS/DB en Supabase runtime. La función no se desplegó y la migración sigue local.
- La sección **Mis pedidos** quedó conectada al cliente solo tras una compuerta explícita `VITE_RIDAOS_COMMERCE_ORDER_STATUS_MODE=qa`; Auth debe estar en Supabase y las variables públicas deben pasar la allowlist QA/local. Al activar el modo oculta datos de demostración y no los presenta como fallback si falla la lectura. El flag sigue desactivado/no configurado en la verificación actual.
