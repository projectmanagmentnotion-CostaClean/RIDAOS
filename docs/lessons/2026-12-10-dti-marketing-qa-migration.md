# Retrospectiva — migración de consentimiento DTI Marketing en QA

## Resultado

La migración `dti_marketing_consent` se aplicó únicamente en Supabase QA (`uzldkpnenmfjfwqfkhre`) después de ejecutar el SQL de integración en una transacción de preflight que terminó en `ROLLBACK`. La prueba persistente volvió a ejecutarse tras aplicar la migración y terminó correctamente. Se desplegó `dti-marketing` solo en QA; transporte, campañas y worker permanecieron desactivados.

## Evidencia

- Suite local: 141/141 pruebas PASS; lint PASS; build PASS.
- SQL de integración QA: PASS; los registros sintéticos se revirtieron y la consulta posterior confirmó cero contactos, eventos u órdenes sintéticas.
- Permisos: tablas privadas con RLS y sin políticas; sin grants directos a roles públicos. RPC de consentimiento solo ejecutable por `service_role`.
- Función QA: estado `ACTIVE`, versión 1. El smoke HTTP no llegó al servidor porque el entorno local no resolvió el hostname de Supabase; el runtime/CORS queda sin comprobar.
- El análisis de seguridad mostró el aviso preexistente `auth_leaked_password_protection` y avisos informativos de RLS sin política. Las tablas de marketing niegan el acceso directo; el aviso de autenticación no se modificó.

## Aprendizaje

Separar el preflight transaccional del cambio persistente evita dejar filas sintéticas durante las pruebas de permisos. Tras desplegar una función, el estado `ACTIVE` y la prueba SQL no sustituyen al smoke HTTP; cuando el entorno no puede resolver el host, se debe conservar el despliegue QA y declarar explícitamente el runtime sin verificar, sin repetir el mismo transporte fallido.

## Límites

No se ejecutaron campañas, correos, worker ni Sandbox Brevo. Esta retrospectiva no acredita aprobación contractual de Brevo. No contiene secretos ni datos de clientes.
