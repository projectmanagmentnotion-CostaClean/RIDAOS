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

- Commit local más reciente: `97108b4dc5462e7b49a4f8fc66f9dd3c2c2f8314` (`docs(commerce): checkpoint pushed account candidate`). Los archivos funcionales y la candidata quedaron sincronizados en la rama remota sin force-push; las retrospectivas marcadas como locales permanecen fuera de GitHub.
- Vercel compiló la rama `feat/ridaos-commerce-v2` en estado **READY** para el commit remoto `aa70db000eca4f89b18655d460812243b175e533`, alias estable `https://ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app/`.
- Revisión renderizada actual: `/#/mi-cuenta` carga normalmente; el acceso real está desactivado en este entorno y el editor de perfil mock aparece con una advertencia explícita de persistencia local. `/#/catalogo` muestra DTI, rotulación, textil, pegatinas, tarjetas, flyers y vinilo. La observación anterior de «Ruta no disponible» fue transitoria y queda corregida.
- La raíz conserva una portada DTI. La ruta de catálogo protegida mantiene las familias comerciales disponibles.
- El SQL de cuenta y el rollback siguen como candidatos versionados; no se ejecutaron contra Supabase. Production y `main` no recibieron cambios.
- Próxima acción: continuar con la integración real de cuenta/checkout solo tras confirmar el destino aislado de Auth y la privacidad/ownership; mantener los recorridos demo claramente etiquetados.

