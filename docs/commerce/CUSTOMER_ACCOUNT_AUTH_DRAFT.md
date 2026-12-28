# Cuenta de cliente y autenticación — RIDAOS Commerce V2

Estado: diseño local para revisión; no aprobado ni conectado a proveedores.

## Estado comprobado del repositorio

- `AuthRepository` solo define `getSession`, `getCurrentRole`, `signInWithPassword` y `signOut`.
- `supabaseAuthRepository` no está implementado: cada método termina en `assertSupabaseFeature`.
- `getSupabaseClient()` devuelve un marcador `implementation: 'placeholder'`; no existe cliente Supabase funcional en esta capa.
- `CustomerRepository` y `OrderRepository` de Supabase también son marcadores que fallan de forma explícita.
- La página general de cuenta lee stores locales con datos de demostración. La página DTI-only usa un acceso de invitado y consulta sus pedidos por el contrato DTI; ese token no es una sesión de cliente.
- El login/refresh de operaciones DTI es para personal, en `sessionStorage` y con permisos propios. No debe reutilizarse para clientes.
- Las migraciones locales encontradas relacionan usuarios Auth con entidades DTI de staff; no hay una tabla general de perfiles/facturación/direcciones acreditada en este árbol.

## Evaluación de acceso

| Opción | Ventaja | Riesgo / trabajo | Estado propuesto |
| --- | --- | --- | --- |
| Contraseña por email | Flujo conocido y soporte actual en la interfaz de dominio | Recuperación, contraseñas y soporte; el repositorio real no existe | No implementar hasta completar recuperación, callback y pruebas de sesión |
| Código de un solo uso por email | Reduce contraseñas y sirve para comprar desde móvil | Requiere proveedor email habilitado, límites antiabuso, expiración y gestión de reenvío | Opción preferida para evaluar; no configurar mientras Brevo/entrega transaccional sigan bloqueados |
| Google OAuth | Menos fricción para quien lo use | Configuración de proveedor, redirect URIs, revisión de scopes y fallback | Opcional posterior; no hay provider en la interfaz actual ni autorización de configuración |
| Compra invitada | Evita obligar a crear cuenta antes de pagar | Recuperación y vínculo de archivos/pedidos exigen credencial de invitado protegida | Mantener separada; no asociar por coincidencia de email |

No se toma una decisión final de proveedor ni se habilita Auth real en este incremento. La compra invitada debe seguir siendo posible.

## Contrato de cuenta a implementar

1. Identidad Auth única; perfil de cliente propio y mínimo, separado de `auth.users` y con políticas RLS por `auth.uid()`.
2. Perfil editable con solo los datos requeridos, direcciones y preferencias. No guardar datos de tarjeta ni inventar obligaciones de facturación.
3. Historial se consulta en servidor con ownership Auth; pedidos invitados aparecen solo tras una prueba explícita de posesión de la credencial invitada y una vinculación auditada. Nunca por email solamente.
4. Archivos se entregan por endpoint que verifica ownership y emite una URL firmada de vida breve. No se guarda ni se muestra un enlace permanente en el perfil.
5. Sesión del navegador usa el mecanismo Auth oficial con expiración/refresh y logout que revoca o limpia la sesión; no copiar la sesión staff DTI.
6. Estados de diseño/cotización/pago/producción no se editan desde el perfil. Aceptación de arte/presupuesto son acciones firmadas y auditadas en sus contratos existentes.
7. Preferencias de marketing separadas de notificaciones transaccionales y con baja reversible y evidenciada. No enviar correos mientras el proveedor siga WAITING_PROVIDER.

## Próximos pasos técnicos, sin conexión remota

- Revisar la interfaz de navegación de autenticación ya existente y diseñar estados de visitante, OTP/callback, error y sesión expirada.
- Definir contratos de `customer_profile`, direcciones y ownership con el diseño universal de pedidos antes de proponer una migración.
- Especificar bloqueo por abuso/rate limit, límites de OTP, expiración, recuperación, borrado/exportación y revocación de sesión.
- Añadir tests locales para aislamiento de ownership, enlace de pedido invitado y rutas de archivo antes de solicitar una migración QA específica.
- Revisión legal/privacidad y aprobación del proveedor de email preceden a activar OTP o Google.

## Seguridad y alcance

Este documento no crea cuentas, sesiones, proveedores, credenciales, migraciones, tablas, rutas, callbacks ni acceso remoto. No altera Production, DTI QA, Stripe, Brevo, DNS ni la rama DTI certificada.
