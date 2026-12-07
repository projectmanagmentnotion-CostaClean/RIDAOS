# RIDAOS DTI — preparación de consentimiento comercial QA

Fecha: 2026-12-07
Rama: `feat/dti-performance-lab-v1-6`
Supabase objetivo previsto: QA `uzldkpnenmfjfwqfkhre`; **sin cambios remotos**.
Estado: arquitectura y código local preparados; captura y transporte desactivados.

## Alcance y decisión

- El propietario quiere ofrecer marketing por email con una casilla opcional, separada del pedido, y permitir la baja.
- El propietario declara aprobación de asesoría para el DPA y la matriz legal, pero todavía no se aportó copia/versiones ni evidencia verificable. Estado: **APROBACIÓN DECLARADA — EVIDENCIA PENDIENTE**.
- El texto del checkout tiene versión `ridaos-dti-marketing-draft-2026-12-07` y sigue siendo un borrador. `DTI_MARKETING_NOTICE_APPROVAL_EVIDENCED` está fijado a `false`; la casilla no se muestra aunque se defina la variable Vite. La captura solo podrá habilitarse mediante un cambio revisado después de aportar la evidencia.
- Los avisos de pedido mantienen su finalidad transaccional. La implementación no lee ni modifica `dti_notification_outbox`, no reclama eventos, no usa el worker y no llama a Brevo.

## Separación de datos y seguridad

- El formulario solo envía `orderId` y la marca explícita `consent: true`; no acepta un email libre. La función vuelve a verificar propiedad autenticada o hash del token invitado y lee el correo canónico del pedido en QA.
- El modelo previsto usa tablas de esquema privado, RLS sin políticas cliente y acceso solo por funciones SQL concedidas a `service_role`. Guarda email normalizado, estado actual, finalidad, fecha del servidor y evento con versión, texto y SHA-256 del aviso, origen, pedido e idempotency key.
- El `orderId` serializa reintentos; un replay conserva el estado actual y no revierte una baja anterior. Una aceptación de otro pedido exige consentimiento explícito nuevo.
- El endpoint de baja es `POST` y requiere un clic confirmatorio. El token HMAC contiene UUID de contacto, no email; se compara en tiempo constante y requiere el secreto `DTI_MARKETING_UNSUBSCRIBE_SECRET`. Abrir el enlace no cambia la preferencia. La ruta retira el token del historial y usa `noindex,nofollow` y `no-referrer`.
- La ayuda `canSendDtiMarketing` solo acepta el estado actual `subscribed` sin fecha de baja. No hay sender implementado: cada futuro envío tendrá que consultar estado/supresión inmediatamente antes de entregar.
- No se crearon listas, plantillas, segmentos, contactos ni campañas en Brevo. Convención propuesta: lista `RIDAOS_DTI_MARKETING_OPTIN`; segmento dinámico `RIDAOS_DTI_SUBSCRIBED_CURRENT`; plantillas `RIDAOS_DTI_CAMPAIGN_<purpose>_<version>`. Deben permanecer fuera del flujo y eventos transaccionales. La segmentación lógica no es aislamiento de datos entre empresas.
- No se añadieron píxeles, analítica o cookies de marketing.

## Artefactos y validación

- `src/pages/Checkout.tsx`: consentimiento separado y fail-closed; no afecta aceptación de arte, transacción ni pedido.
- `src/pages/DtiMarketingUnsubscribe.tsx`: baja confirmada a través de la ruta SPA existente.
- `supabase/functions/dti-marketing/index.ts`: valida ownership, escribe consentimiento o procesa una baja firmada; no realiza entregas.
- `supabase/functions/_shared/dtiMarketing.mjs`: token de baja y control de estado.
- `docs/dti/dti-marketing-consent-migration-draft.sql`: DDL propuesto, **no es una migración numerada ni se ha aplicado**.
- `tests/dtiMarketing.test.mjs`: contrato local de feature gate, coherencia del aviso, firma, supresión e aislamiento del worker.

No se pudo ejecutar `supabase migration new` porque la CLI no está instalada en este entorno. Por la regla del skill Supabase, el DDL queda como borrador documental; no se inventó un número de migración ni se aplicó remotamente. Aplicar una migración QA requiere generar el archivo con la CLI, revisar rollback/retención y autorización específica de ese cambio remoto.

## Pendientes para activar

1. Aportar evidencia privada/versionada del DPA, entidad contratante y matriz; no copiar contratos ni datos fiscales al repositorio público.
2. Obtener revisión legal del texto y aviso de privacidad; fijar una nueva versión/hash aprobado y actualizar los dos contratos de código.
3. Generar y revisar una migración numerada con la CLI; validar SQL en base local efímera y después pedir autorización para aplicarla únicamente en QA.
4. Crear/verificar el secreto dedicado de baja mediante aprobación independiente y almacenamiento de QA; no leer ni revelar su valor.
5. Desplegar la función solo en QA, configurar el origen exacto permitido y el flag únicamente tras los gates anteriores.
6. Probar ownership invitado/autenticado, permisos negativos, replay, baja repetida, email desconocido, tokens manipulados y estados/supresión antes de cualquier envío.
7. El transporte Brevo sigue desactivado; la sonda Sandbox y su certificación permanecen sujetas a DPA verificable y credencial autorizada. No activar campañas ni cookies en esta fase.
