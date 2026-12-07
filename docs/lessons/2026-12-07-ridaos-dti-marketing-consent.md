# ridaos-dti-marketing-consent

Fase: preparación técnica y seguridad
Estado: borrador local; no compartir sin anonimizar.

## Contexto

Preparación de una captura opcional de marketing para un e-commerce DTI existente, con notificaciones transaccionales, cola y proveedor de correo ya separados. La revisión legal se declaró aprobada por el propietario, pero no se aportó evidencia contractual/versionada verificable.

## Problema y causa

El checkout no tenía consentimiento comercial, historial de baja ni un mecanismo de exclusión. Añadir una casilla sin evidencia aprobada del aviso podría empezar a recopilar datos bajo texto no validado; reutilizar el outbox mezclaría comunicaciones comerciales con estados de pedido.

## Solución

Se preparó localmente un flujo de consentimiento separado, ownership por pedido invitado/autenticado, registro previsto con version/hash/origen/finalidad/hora/idempotencia, endpoint de baja POST con confirmación y token HMAC sin dirección de correo. La captura queda cerrada por constante de aprobación falsa. El DDL es un borrador documental porque la CLI Supabase no estaba instalada; no se aplicó ninguna migración, función, secreto o envío remoto.

## Evidencia anonimizada

En worktree QA: `npm test` 133/133 PASS; `npm run lint` PASS; `npm run build` PASS; `git diff --check` PASS; pruebas focalizadas 7/7 PASS. Las pruebas cubren firma/manipulación de token, gate cerrado, wording consistente, estado de baja y aislamiento de worker; no ejecutan Postgres ni un flujo remoto.

## Aplicabilidad y riesgos

Aplicable a capturas opt-in cuyo aviso no tenga evidencia de aprobación: mantener un gate de código cerrado, el registro de consentimiento fuera del outbox y la baja separada de cualquier envío. Riesgo restante: el DDL aún no se ha ejecutado en Postgres, la retención/ejercicio de derechos requiere política aprobada y no existe sender que compruebe el estado actual antes de entregar.

## Propuesta al estándar

No se identifica un cambio transferible: DDF 1.1.0 ya exige bases jurídicas, textos, retención, consentimiento y gates de QA. No proponer PR al maestro.

## Revisión y decisión

Revisión local contra las reglas de RIDAOS y DDF 1.1.0. No se exportan datos, contratos ni credenciales. Mantener la activación bloqueada hasta evidencia legal, migración local/QA revisada, secreto dedicado y pruebas de ownership, replay y baja.
