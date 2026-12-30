# RIDAOS PRINT Commerce V2 — checkpoint de continuidad

Fecha: 2026-12-30  
Rama candidata: `feat/ridaos-commerce-v2`

## Trabajo de esta continuidad

- El simulador local de RIDAOS Club ahora rechaza resultados derivados que excedan el rango numérico finito de JavaScript. No cambia fórmulas, equivalencias, niveles, recompensas ni reglas comerciales.
- Se añadieron casos de regresión para desbordamiento de puntos emitidos y contribución calculada.
- El simulador continúa disponible solo como herramienta de desarrollo, con entradas explícitas, sin persistencia ni conexión a cuentas o pedidos.
- La revisión de correo no encontró un cambio local pendiente seguro: las plantillas siguen separadas entre transaccional y marketing, no enviables, y la baja/consentimiento persistidos permanecen bloqueados por contrato/runtime.
- El perfil de cuenta aún es demostrativo y solo de lectura; no se añadieron datos de dirección ni se inventó un contrato de persistencia.

## Continuidad — perfil de demostración

- El perfil de la cuenta ahora permite editar nombre, correo, teléfono y empresa cuando la aplicación está en modo `mock` y sin autenticación remota.
- La validación recorta valores, exige campos de contacto válidos y limita sus longitudes. Los cambios se guardan mediante el repositorio de demostración existente en el almacenamiento local de este navegador.
- La interfaz explica que esos datos no actualizan una cuenta real ni se envían a Ridaos. Con Supabase o Auth remota activos muestra el estado pendiente de contrato persistente y no ofrece el formulario.
- No se añadieron direcciones, preferencias legales ni campos de facturación porque no existe un contrato de datos aprobado para persistirlos.
- La visualización directa en Chrome local no se pudo completar: la pestaña recibió `ERR_CONNECTION_TIMED_OUT` al abrir `127.0.0.1:5173`. La compilación de producción sí terminó correctamente.

## Continuidad — contrato candidato de cuenta

- Se prepararon una migración local y su rollback para perfiles y direcciones guardadas, con propiedad por usuario Auth, RLS de lectura/escritura por `auth.uid()`, límites de campo y una sola dirección predeterminada por propósito.
- El perfil no duplica el email de Auth. Los snapshots de envío de pedidos permanecen independientes de la agenda editable de direcciones.
- Los archivos están marcados como candidatos locales y no se aplicaron en Supabase QA ni Production.
- Las pruebas añadidas son comprobaciones estáticas del texto SQL. No prueban el comportamiento de RLS en PostgreSQL; falta ejecución y rollback en una base aislada.

## Verificación

- Suite completa: **387/387 PASS**.
- `npm run lint`: **PASS**.
- `npm run build`: **PASS**, 571 módulos transformados.
- Sin escrituras remotas, cambios de configuración, pagos, correos o campañas.

## Límites vigentes

- El Club no está activo ni presenta saldos reales; falta política comercial aprobada y ledger persistido/auditable.
- Perfil/direcciones no tienen persistencia QA/Production acreditada. No debe inferirse propiedad por email.
- Correos y bajas permanecen en modo de vista previa; no se activó Brevo.
- La Preview conserva autenticación; no se modificó Production, `main`, DNS, Stripe Live o DTI.

## Continuidad — sincronización y revisión de Preview

- Commit local más reciente al pausar: `b49eb13bd71e10ff5c1903900d38f56b279b0f09` (`feat(account): prepare profile and address schema candidate`). La rama remota recibió los cambios de aplicación y la candidata en un commit basado en su HEAD previo; el ref se actualizó sin force-push. Retrospectivas marcadas como locales se conservaron fuera de GitHub.
- Vercel compiló la rama `feat/ridaos-commerce-v2` en estado **READY** para el commit remoto `d704e82c30eae8f8b9cbebc72b0d855e13d8c506`, alias estable `https://ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app/`.
- La revisión renderizada de la raíz mostró la portada DTI. El enlace visible «Mi cuenta» llevó a `/#/mi-cuenta`, que mostró «Ruta no disponible». No se determinó todavía si depende de la política de publicación o de la tabla de rutas.
- El SQL de cuenta y el rollback permanecen como candidatos versionados; no se ejecutaron contra Supabase. Production y `main` no recibieron cambios.
- Próxima acción: corregir el acceso completo del catálogo/cuenta en Preview protegida y verificar visualmente el editor de perfil mock; preservar DTI-only en Production.

