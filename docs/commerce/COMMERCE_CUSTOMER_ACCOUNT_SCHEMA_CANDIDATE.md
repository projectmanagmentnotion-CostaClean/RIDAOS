# RIDAOS Commerce V2 — candidate schema de cuenta

Estado: diseño local, no aplicado, no aprobado para uso comercial.

## Alcance

La candidata separa el perfil y las direcciones guardadas de los snapshots de pedido existentes:

- `commerce_customer_profiles` guarda `display_name`, teléfono y empresa opcional, con una fila por usuario Auth.
- El correo continúa en Supabase Auth; la candidata no duplica el identificador de acceso.
- `commerce_customer_addresses` guarda destinatario, datos de contacto y dirección reutilizable, propiedad de un único usuario Auth.
- Cada dirección puede ser la predeterminada de envío, facturación, ambas o ninguna. Índices parciales permiten una única predeterminada por usuario y propósito.
- Las direcciones copiadas a un pedido permanecen en el snapshot comercial del pedido y no se actualizan cuando el cliente cambia su agenda.

## Controles propuestos

- RLS en ambas tablas con políticas `SELECT`, `INSERT`, `UPDATE` y `DELETE` comprobando `auth.uid() = user_id`.
- Sin lectura o escritura para `anon`; `authenticated` obtiene solo CRUD bajo RLS.
- `user_id` queda ligado a `auth.users(id)` y se elimina en cascada al borrar la cuenta.
- Límites de longitud y campos normalizados. La migración no guarda tarjetas, códigos de pago, preferencias de marketing ni datos de consentimiento.
- Un disparador actualiza `updated_at` en el servidor.
- El rollback se niega a borrar si cualquiera de las tablas contiene una fila.

## Revisión requerida antes de activar

1. Revisión de privacidad/retención y aprobación del responsable legal antes de guardar direcciones de clientes.
2. Ejecutar migración y rollback en Postgres aislado; probar dos usuarios autenticados, lecturas cruzadas, inserciones con `user_id` ajeno, cambios de propiedad y concurrencia de direcciones predeterminadas.
3. Revalidar contratos de pedidos y facturación antes de enlazar el perfil al checkout.
4. Implementar el adaptador Supabase y pruebas de ownership solo después de superar la revisión y obtener autorización de QA.

Los tests locales existentes solo validan el contrato textual de esta migración y su rollback. No demuestran el comportamiento RLS en Postgres; no se ha aplicado a Supabase QA ni a Production.

