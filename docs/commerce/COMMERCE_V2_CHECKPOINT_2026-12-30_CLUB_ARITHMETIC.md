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

- Corrección de resolución de rutas: commit local `ed7ec7401afc0e0620e4663d6434601bbcb1922c`; commit remoto `28be901ba51ba1e2791dabb740b77c13fe70c69a`. Se añadieron mapeos de perfil, pedidos, detalle e historial; la ruta privada de archivos continúa fallando cerrado bajo DTI-only.
- Vercel compiló el commit remoto `28be901ba51ba1e2791dabb740b77c13fe70c69a` en estado **READY**, deployment `dpl_KMkjWvKDN7otMGB9i9k5RRmN2SEg`, alias estable `https://ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app/`.
- Revisión renderizada del deployment: `/#/mi-cuenta` carga el prototipo local con aviso de datos demostrativos y acceso real desactivado. `/#/catalogo` muestra las familias DTI, rotulación, textil, pegatinas, tarjetas, flyers y vinilo. No se guardaron datos durante la revisión.
- Verificación del cambio: pruebas focalizadas 7/7; suite 387/387; lint, build y `git diff --check` PASS. El build transformó 571 módulos.
- La raíz conserva una portada DTI. La ruta de catálogo protegida mantiene las familias comerciales disponibles.
- El SQL de cuenta y el rollback siguen como candidatos versionados; no se ejecutaron contra Supabase. Production y `main` no recibieron cambios.
- Próxima acción: continuar con la integración real de cuenta/checkout solo tras confirmar el destino aislado de Auth y la privacidad/ownership; mantener los recorridos demo claramente etiquetados.

## Continuidad — cableado de Web QA por rama

- El cliente Supabase del área de cuenta, pedidos y archivos lee una única configuración de build. El Web QA se selecciona solo cuando Vercel compila `feat/ridaos-commerce-v2` como Preview; otros entornos conservan su configuración normal.
- Las variables Web QA se leen como propiedades estáticas de `import.meta.env`. Se eliminaron alias al objeto completo de entorno para impedir que Vite incorpore esos valores en bundles de ramas no autorizadas.
- Evidencia con valores sintéticos: URL/clave marcadoras ausentes del artefacto de otra rama Preview y presentes en el artefacto de la rama Preview autorizada. No se usaron ni imprimieron credenciales reales.
- Suite completa: **393/393 PASS**; lint y build: **PASS**; `git diff --check`: **PASS**. No se habilitaron Auth, cobros, envíos de correo ni cambios remotos.
- Brevo: la sesión quedó autenticada, pero Brevo exige una verificación de identidad antes de generar la clave `RIDAOS-QUOTE-QA`. El formulario está preconfigurado con alcance restringido a emails transaccionales y vencimiento de 7 días. La clave todavía no se creó ni guardó; no se transfirió ninguna credencial y no se envió correo.
- Código y checkpoint sincronizados: commit local `60b53c8`; commit remoto `eea9f4d9a2442eb14ab96c955866c4a4c212a30a`, creado con `c59dbfa0ff6fb24dbbc1e3b26acf17ce56736cbc` como padre y sin force push. Vercel confirmó estado **READY** para `eea9f4d9a2442eb14ab96c955866c4a4c212a30a`, deployment `dpl_8M4YVKFSXtrP8VGgysHPeUJqKaKE`, alias estable `https://ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app/`.
- Production y `main` no se modificaron. La integración de correo sigue bloqueada por la verificación de identidad requerida por Brevo; no se ha enviado correo.

## Continuidad — CTA de consulta Sticker Lab

- El botón secundario «Consultar por WhatsApp» abre el número comercial ya confirmado por el propietario; no incluye mensaje preescrito ni envía comunicaciones. Commit local `e367982`; incorporado en el commit remoto `19ca60c5b07c69e04dd82d70054b45a19a6e32e0`.
- La rama remota posterior `ebeeebc357d7a77ad283173b4c299a7fb131b3c2` conserva el CTA y añade las guardas de Auth. Vercel está **READY** para ese SHA, deployment `dpl_AEhScPrvm24fbc5oAuAowh2EiofG`, alias estable protegido `https://ridaos-git-f-4b8126-projectmanagmentnotion-costacleans-projects.vercel.app/`.
- Verificación local posterior: suite completa **395/395 PASS**, lint, build y `git diff --check` PASS.

## Continuidad — guardas de Auth y datos de demostración

- Auth del navegador y sus callbacks solo se activan si la URL pertenece a QA/local permitido y la clave es publishable o anon. Una URL de producción, variable ausente o clave inválida deja el acceso apagado.
- El fixture del perfil usa `cliente@example.invalid` y no inventa teléfono real. El cambio no asocia perfiles a pedidos ni activa Auth.
- La nota de Auth registra que el proyecto Web QA referido no está disponible en las conexiones Supabase actuales. La lectura actual de ambas cuentas conectadas solo encontró `Ridaos DTI QA`, Production y otros proyectos; no apareció `hwkkuhsbizcqsakxahyk`. No se reutilizó el proyecto DTI para Auth de clientes, y OTP/Google no se activan ni se probaron en remoto.
- Commits: local `56a7313`; remoto `ebeeebc357d7a77ad283173b4c299a7fb131b3c2`. La rama protegida quedó **READY** en el deployment indicado arriba.
- Verificación de este conjunto: suite completa **395/395 PASS**, lint y build PASS. La rama remota está actualizada; quedan sin resolver la disponibilidad del proyecto Web QA y la verificación de Brevo.
