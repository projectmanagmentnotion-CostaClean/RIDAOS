# RIDAOS Club — candidato de ledger auditable

Estado: candidato local; no aplicado a Supabase QA ni Production.

## Alcance

El candidato añade un registro append-only de puntos con una RPC server-side para añadir un evento. Cada fila conserva solo un UUID de sujeto Auth, tiene una clave de idempotencia única por sujeto y registra el tipo, delta, referencia opcional y fecha de servidor. La FK y la conducta ante borrado de cuenta quedan pendientes porque no existe una decisión de retención aprobada. Solo `service_role` puede invocar la RPC; no se conceden permisos directos de tabla a clientes.

La operación serializa escrituras por usuario, rechaza reutilizar claves con contenido distinto, impide balances negativos o fuera del rango seguro y permite una única reversión compensatoria por fila original. El cliente y `service_role` no reciben permisos directos para editar o eliminar filas; la propiedad administrativa de la base sigue pudiendo modificarlas.

## Límites deliberados

Este trabajo no define acumulación por compra, valoración económica, recompensas, niveles, caducidad, activación comercial, conversión monetaria ni política de elegibilidad. El simulador y las primitivas locales no representan saldo real. La interfaz continúa desactivada como programa comercial.

## Validación pendiente

- Revisar el contrato SQL contra una versión local aislada de PostgreSQL/Supabase y ejecutar el fixture con concurrencia.
- Verificar privilegios efectivos de owner, `service_role`, `authenticated` y `anon` en el runtime aislado.
- Definir con privacidad/legal si el borrado de Auth elimina, anonimiza o conserva la actividad del Club antes de añadir una FK o política de retención.
- Diseñar una Edge Function autenticada que derive `customer_id` de la sesión verificada; no aceptar un ID libre desde el navegador.
- Tratar `reference_id` como identificador opaco sin datos personales en la Edge Function futura.
- Añadir lectura de historial con ownership y paginación antes de mostrar puntos en área personal.
- Revisión legal/comercial y autorización separada antes de aplicar el candidato a QA.

