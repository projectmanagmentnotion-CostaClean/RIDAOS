# Cuenta de cliente y autenticación — RIDAOS Commerce V2

Estado: diseño y flujo de autenticación en código QA; proveedor, variables y activación siguen pendientes. No aprobado para producción.

## Estado comprobado del repositorio

- `AuthRepository` ofrece sesión, acceso por contraseña, solicitud y verificación de código temporal por correo, recuperación/actualización de contraseña, OAuth con Google y cierre de sesión.
- El cliente Supabase aplica PKCE, persiste/renueva la sesión y acepta solo los proyectos QA exactos aprobados o Supabase local.
- Los métodos por código, Google y recuperación se muestran únicamente cuando `VITE_RIDAOS_AUTH_METHODS_MODE=qa`, `VITE_RIDAOS_AUTH_MODE=supabase` y la configuración efectiva contiene URL Web QA exacta y clave publishable/anon válida. En la rama exacta de Commerce V2 Preview se seleccionan `VITE_WEB_QA_SUPABASE_URL` y `VITE_WEB_QA_SUPABASE_ANON_KEY`; URL o clave ausentes mantienen Auth apagado.
- El acceso por código usa `shouldCreateUser: false` y un código de seis cifras. El fallo de solicitud usa un mensaje genérico y no añade cuentas. Google solicita scopes predeterminados y retorna al origen del sitio.
- La recuperación solicita un retorno HTTPS de origen exacto a `/#/mi-cuenta`; el cliente solo muestra el formulario de nueva contraseña al recibir el evento Auth `PASSWORD_RECOVERY`, no por un parámetro de URL libre. La sesión se conserva con PKCE del cliente Supabase.
- La bandera no está configurada en Vercel y la interfaz continúa apagada en Preview. Los intentos remotos, SMTP, plantillas OTP, callback de recuperación/OAuth y usuarios QA reales no se han probado.
- En la revisión del 2027-01-02, el proyecto Web QA referido por el código no apareció en ninguna de las dos cuentas Supabase conectadas. No se asignó el proyecto DTI QA a Auth de clientes, ni se crearon proyectos o credenciales. La ruta de Auth continúa local, sin publicar ni activar.
- Las lecturas de historial, archivos y aceptaciones conservan sus propios controles opt-in de QA y ownership. La identidad Auth por sí sola no concede rol ni acceso a pedidos.
- La página general de cuenta lee stores locales con datos de demostración. La página DTI-only usa un acceso de invitado y consulta sus pedidos por el contrato DTI; ese token no es una sesión de cliente.
- El login/refresh de operaciones DTI es para personal, en `sessionStorage` y con permisos propios. No debe reutilizarse para clientes.
- Las migraciones locales encontradas relacionan usuarios Auth con entidades DTI de staff; no hay una tabla general de perfiles/facturación/direcciones acreditada en este árbol.

## Evaluación de acceso

| Opción | Ventaja | Riesgo / trabajo | Estado propuesto |
| --- | --- | --- | --- |
| Contraseña por email | Flujo de inicio, recuperación y cambio de contraseña en repositorio Supabase QA | Soporte, redirect allowlist, expiración y pruebas de sesión siguen pendientes | Disponible detrás de Auth QA; no habilitar públicamente |
| Código de un solo uso por email | Reduce contraseñas y sirve para comprar desde móvil | Requiere plantilla Auth que emita `{{ .Token }}`, transporte disponible, límites antiabuso, expiración y gestión de reenvío | Flujo local implementado, apagado; primero configurar y verificar en Web QA |
| Google OAuth | Menos fricción para quien lo use | Configuración de proveedor, redirect URI del sitio, revisión de scopes y fallback | Botón e intercambio OAuth implementados detrás de la misma bandera QA; proveedor Google no está configurado |
| Compra invitada | Evita obligar a crear cuenta antes de pagar | Recuperación y vínculo de archivos/pedidos exigen credencial de invitado protegida | Mantener separada; no asociar por coincidencia de email |

No se toma una decisión final de proveedor ni se habilita Auth real en este incremento. La compra invitada debe seguir siendo posible.

## Contrato de cuenta a implementar

1. Identidad Auth única; perfil de cliente propio y mínimo, separado de `auth.users` y con políticas RLS por `auth.uid()`.
2. Perfil editable con solo los datos requeridos, direcciones y preferencias. No guardar datos de tarjeta ni inventar obligaciones de facturación.
3. Historial se consulta en servidor con ownership Auth; pedidos invitados aparecen solo tras una prueba explícita de posesión de la credencial invitada y una vinculación auditada. Nunca por email solamente.
4. Archivos se entregan por endpoint que verifica ownership y emite una URL firmada de vida breve. No se guarda ni se muestra un enlace permanente en el perfil.
5. Sesión del navegador usa el mecanismo Auth oficial con persistencia y refresh; el logout actual limpia la sesión local. La revocación global de sesiones no está implementada. No copiar la sesión staff DTI.
6. Estados de diseño/cotización/pago/producción no se editan desde el perfil. Aceptación de arte/presupuesto son acciones firmadas y auditadas en sus contratos existentes.
7. Preferencias de marketing separadas de notificaciones transaccionales y con baja reversible y evidenciada. No enviar correos mientras el proveedor siga WAITING_PROVIDER.

## Próximos pasos de QA, sin habilitar la experiencia pública

- Configurar solo en Web QA la plantilla de código OTP y redirect URI/cliente Google; comprobar además Redirect URLs de recuperación. Mantener fuera el proyecto DTI y Production.
- Definir contratos de `customer_profile`, direcciones y ownership con el diseño universal de pedidos antes de proponer una migración.
- Especificar bloqueo por abuso/rate limit, límites de OTP, expiración, recuperación, borrado/exportación y revocación de sesión.
- Verificar rate limit, expiración, rechazo de correo no autorizado, callback PKCE de OTP/Google/recuperación, cambio de contraseña, logout, sesión y ownership con cuentas sintéticas de Web QA.
- Revisión legal/privacidad y aprobación del proveedor de email preceden a activar OTP o Google.

## Seguridad y alcance

El código local no creó cuentas ni credenciales, y no configuró proveedores, SMTP, plantillas, callbacks remotos, migraciones, tablas o acceso remoto. No altera Production, DTI QA, Stripe, Brevo, DNS ni la rama DTI certificada.
