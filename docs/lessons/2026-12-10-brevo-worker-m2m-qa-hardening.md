# brevo-worker-m2m-qa-hardening

Fase: QA-only Brevo M2M worker hardening
Estado: borrador local; no compartir sin anonimizar.

## Contexto
El checkout de la rama DTI ya contenía el adaptador Brevo OAuth M2M y una guarda temprana que impide tocar el outbox mientras el transporte está apagado. El worker desplegado en QA seguía siendo una versión anterior con API key estática; no se desplegó durante esta revisión.

## Problema y causa
El adaptador reutilizaba tokens con margen de expiración, pero un HTTP 401 de envío era clasificado como rechazo permanente y dejaba el token rechazado en caché. Los intentos posteriores podían volver a presentar ese token hasta su vencimiento.

## Solución
Cuando Brevo responde 401, invalidar únicamente el token usado por esa petición y devolver un resultado retryable. El outbox existente espera su siguiente ciclo normal y solicita un token nuevo; no se hace un reenvío inmediato. Respuestas ambiguas (timeout, 409/5xx u otras ya clasificadas como inciertas) mantienen su ruta de conciliación para evitar duplicados.

## Evidencia anonimizada
Añadidas pruebas de expiración anticipada y 401→token nuevo. Suite completa: 143/143 PASS; ESLint PASS; Vite/TypeScript build PASS. Las pruebas usan dobles locales; no se llamó a Brevo, no se desplegó y no se reclamó ni procesó ningún registro del outbox.

## Aplicabilidad y riesgos
Aplicable a adaptadores OAuth M2M con token de vida corta. Un 401 por credenciales de cliente inválidas seguirá siendo retryable por el límite/backoff existente y agotará los intentos sin exponer texto del proveedor. El runtime QA debe validar la app M2M y scope efectivos antes de habilitar tráfico. El flag de transporte debe permanecer en false durante este ciclo.

## Propuesta al estándar
Lección reutilizable potencial: distinguir el 401 de token caducado del rechazo permanente, invalidar solo el token concurrentemente usado y permitir un reintento diferido y acotado. Antes de proponerla al repositorio maestro, verificar que no exista una entrada equivalente y mantener fuera IDs, secretos, datos de clientes y código privado.

## Revisión y decisión
No se preparó PR al framework maestro. Pendiente verificar metadatos de la app Brevo existente y, solo después de superar preflight, promover el worker exclusivamente a QA. La evidencia DPA continúa siendo un gate separado para la llamada Sandbox.